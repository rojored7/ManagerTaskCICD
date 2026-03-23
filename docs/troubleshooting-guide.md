# Troubleshooting Guide

## Quick Reference

| Symptom | Likely Cause | Quick Fix | Details |
|---------|--------------|-----------|---------|
| Pods crashing | OOM/Resource limits | Increase limits | [Resource Issues](#resource-issues) |
| 502 errors | Backend down | Check pod health | [Service Errors](#502-bad-gateway) |
| Slow responses | Database queries | Check indexes | [Performance](#performance-issues) |
| Connection refused | Network policy | Check policies | [Network Issues](#network-issues) |
| Auth failures | JWT expired/invalid | Check secrets | [Authentication](#authentication-issues) |

## Common Issues and Solutions

### Pod Issues

#### Pods Not Starting

**Symptoms:**
- Pod stuck in `Pending` state
- Pod stuck in `ContainerCreating`
- Pod continuously restarting (`CrashLoopBackOff`)

**Diagnosis:**
```bash
# Check pod status and events
kubectl describe pod <pod-name> -n task-manager-production

# Check logs
kubectl logs <pod-name> -n task-manager-production --previous

# Check resource availability
kubectl top nodes
kubectl describe node <node-name>
```

**Solutions:**

1. **Image Pull Errors**
```bash
# Check if image exists
docker pull your-registry/backend:latest

# Check image pull secrets
kubectl get secret regcred -n task-manager-production -o yaml

# Recreate image pull secret
kubectl create secret docker-registry regcred \
  --docker-server=your-registry \
  --docker-username=your-username \
  --docker-password=your-password \
  --docker-email=your-email \
  -n task-manager-production
```

2. **Resource Constraints**
```bash
# Check resource requests vs available
kubectl describe node | grep -A 5 "Allocated resources"

# Temporarily reduce resource requests
kubectl edit deployment backend -n task-manager-production
# Modify:
# resources:
#   requests:
#     memory: "256Mi"  # Reduce from 512Mi
#     cpu: "100m"      # Reduce from 250m
```

3. **Configuration Issues**
```bash
# Verify ConfigMaps exist
kubectl get configmap -n task-manager-production

# Check secret values (base64 encoded)
kubectl get secret backend-secrets -n task-manager-production -o yaml

# Test configuration locally
kubectl run test-pod --image=your-registry/backend:latest \
  --rm -it --restart=Never \
  -n task-manager-production \
  -- /bin/sh -c "env | grep DATABASE"
```

### Resource Issues

#### Out of Memory (OOM) Kills

**Symptoms:**
- Pod restarts with exit code 137
- `OOMKilled` in pod description
- Application becomes unresponsive before crash

**Diagnosis:**
```bash
# Check memory usage
kubectl top pod <pod-name> -n task-manager-production

# Check OOM events
kubectl get events -n task-manager-production | grep OOM

# Check container limits
kubectl describe pod <pod-name> -n task-manager-production | grep -A 3 "Limits:"
```

**Solutions:**
```yaml
# Increase memory limits in deployment
spec:
  containers:
  - name: backend
    resources:
      requests:
        memory: "512Mi"
      limits:
        memory: "1Gi"  # Increase from 512Mi
```

```bash
# For Node.js applications, set max heap size
kubectl set env deployment/backend \
  NODE_OPTIONS="--max-old-space-size=768" \
  -n task-manager-production
```

#### CPU Throttling

**Symptoms:**
- Slow response times
- High CPU wait times
- Requests timing out

**Diagnosis:**
```bash
# Check CPU usage vs limits
kubectl top pod -n task-manager-production

# Check throttling metrics
kubectl exec <pod-name> -n task-manager-production \
  -- cat /sys/fs/cgroup/cpu/cpu.stat | grep throttled
```

**Solutions:**
```bash
# Increase CPU limits
kubectl edit deployment backend -n task-manager-production
# Modify:
# resources:
#   limits:
#     cpu: "1000m"  # Increase from 500m

# Or remove CPU limits (use with caution)
# resources:
#   requests:
#     cpu: "250m"
#   # No CPU limit specified
```

### Network Issues

#### Service Discovery Failures

**Symptoms:**
- "Name or service not known" errors
- Cannot connect to other services
- Intermittent connection failures

**Diagnosis:**
```bash
# Test DNS resolution
kubectl run -it --rm debug --image=busybox --restart=Never \
  -n task-manager-production \
  -- nslookup backend-service

# Check service endpoints
kubectl get endpoints -n task-manager-production

# Check service selector matching
kubectl get svc backend-service -n task-manager-production -o yaml
kubectl get pods -l app=backend -n task-manager-production
```

**Solutions:**
```bash
# Restart CoreDNS
kubectl rollout restart deployment/coredns -n kube-system

# Check and fix service selectors
kubectl patch svc backend-service \
  -p '{"spec":{"selector":{"app":"backend"}}}' \
  -n task-manager-production

# Use full DNS names
# Instead of: backend-service
# Use: backend-service.task-manager-production.svc.cluster.local
```

#### Connection Timeouts

**Symptoms:**
- Requests hang for 30+ seconds
- "Connection timed out" errors
- Partial page loads

**Diagnosis:**
```bash
# Test connectivity from pod
kubectl exec -it <frontend-pod> -n task-manager-production \
  -- curl -v http://backend-service:8011/health

# Check network policies
kubectl get networkpolicy -n task-manager-production

# Trace network path
kubectl exec -it <pod-name> -n task-manager-production \
  -- traceroute backend-service
```

**Solutions:**
```bash
# Temporarily disable network policies (for testing)
kubectl delete networkpolicy --all -n task-manager-production

# Check firewall rules (cloud provider specific)
# AWS:
aws ec2 describe-security-groups --group-ids sg-xxxxx

# Add missing network policy rules
kubectl apply -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-frontend-to-backend
  namespace: task-manager-production
spec:
  podSelector:
    matchLabels:
      app: backend
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: frontend
    ports:
    - protocol: TCP
      port: 8011
EOF
```

### Database Issues

#### Connection Pool Exhaustion

**Symptoms:**
- "Too many connections" errors
- Requests hanging
- Database CPU at 100%

**Diagnosis:**
```bash
# Check current connections
kubectl exec -it postgres-0 -n task-manager-production \
  -- psql -U taskmanager -c "SELECT count(*) FROM pg_stat_activity;"

# Check connection states
kubectl exec -it postgres-0 -n task-manager-production \
  -- psql -U taskmanager -c "SELECT state, count(*) FROM pg_stat_activity GROUP BY state;"

# Check backend pool settings
kubectl get deployment backend -n task-manager-production -o yaml | grep -A 5 "DB_POOL"
```

**Solutions:**
```bash
# Increase connection pool size
kubectl set env deployment/backend \
  DB_POOL_MAX=50 \
  DB_POOL_MIN=10 \
  -n task-manager-production

# Kill idle connections
kubectl exec -it postgres-0 -n task-manager-production -- psql -U taskmanager -c "
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE state = 'idle'
  AND state_change < NOW() - INTERVAL '10 minutes';"

# Restart backend to reset connections
kubectl rollout restart deployment/backend -n task-manager-production
```

#### Slow Queries

**Symptoms:**
- API responses > 1 second
- Database CPU high
- Timeouts on complex operations

**Diagnosis:**
```bash
# Enable slow query logging
kubectl exec -it postgres-0 -n task-manager-production \
  -- psql -U taskmanager -c "ALTER SYSTEM SET log_min_duration_statement = 1000;"

# Check slow queries
kubectl logs postgres-0 -n task-manager-production | grep "duration:"

# Check query execution plans
kubectl exec -it postgres-0 -n task-manager-production \
  -- psql -U taskmanager -c "EXPLAIN ANALYZE SELECT * FROM tasks WHERE user_id = 1;"
```

**Solutions:**
```sql
-- Add missing indexes
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_created_at ON tasks(created_at DESC);

-- Update statistics
ANALYZE tasks;
VACUUM ANALYZE;

-- Check and fix bloated tables
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
LIMIT 10;

-- Rebuild bloated indexes
REINDEX TABLE tasks;
```

### Application Issues

#### 502 Bad Gateway

**Symptoms:**
- Nginx returns 502 errors
- "upstream connect error"
- Service unreachable

**Diagnosis:**
```bash
# Check backend pods
kubectl get pods -l app=backend -n task-manager-production

# Check ingress controller logs
kubectl logs -l app.kubernetes.io/name=ingress-nginx \
  -n ingress-nginx --tail=50

# Test backend directly
kubectl port-forward svc/backend-service 8011:8011 \
  -n task-manager-production
curl http://localhost:8011/health
```

**Solutions:**
```bash
# Restart backend pods
kubectl rollout restart deployment/backend -n task-manager-production

# Check and update ingress configuration
kubectl edit ingress task-manager-ingress -n task-manager-production
# Ensure backend service name and port are correct

# Increase ingress timeouts
kubectl annotate ingress task-manager-ingress \
  nginx.ingress.kubernetes.io/proxy-connect-timeout="30" \
  nginx.ingress.kubernetes.io/proxy-send-timeout="30" \
  nginx.ingress.kubernetes.io/proxy-read-timeout="30" \
  -n task-manager-production
```

#### Authentication Issues

**Symptoms:**
- "Invalid token" errors
- Users logged out unexpectedly
- 401 Unauthorized responses

**Diagnosis:**
```bash
# Check JWT secret
kubectl get secret jwt-secret -n task-manager-production -o yaml

# Verify secret is mounted correctly
kubectl exec backend-pod -n task-manager-production \
  -- env | grep JWT

# Check token expiration settings
kubectl get configmap backend-config -n task-manager-production \
  -o yaml | grep JWT_EXPIRES
```

**Solutions:**
```bash
# Regenerate JWT secret (will log out all users)
kubectl create secret generic jwt-secret \
  --from-literal=secret=$(openssl rand -base64 64) \
  -n task-manager-production \
  --dry-run=client -o yaml | kubectl apply -f -

# Restart backend to pick up new secret
kubectl rollout restart deployment/backend -n task-manager-production

# Increase token expiration time
kubectl edit configmap backend-config -n task-manager-production
# Set: JWT_EXPIRES_IN: "7d"
```

### Performance Issues

#### High Response Times

**Symptoms:**
- P95 latency > 500ms
- User complaints about slowness
- Grafana alerts firing

**Diagnosis:**
```bash
# Check current metrics
curl http://backend-service:8011/metrics | grep http_request_duration

# Profile the application
kubectl exec backend-pod -n task-manager-production \
  -- kill -USR2 1  # Trigger heap dump for Node.js

# Check resource usage
kubectl top pods -n task-manager-production
```

**Solutions:**
```bash
# Enable Redis caching
kubectl set env deployment/backend \
  REDIS_ENABLED=true \
  REDIS_HOST=redis-service \
  CACHE_TTL=300 \
  -n task-manager-production

# Scale horizontally
kubectl scale deployment/backend --replicas=5 \
  -n task-manager-production

# Enable HPA
kubectl autoscale deployment backend \
  --cpu-percent=70 \
  --min=3 --max=10 \
  -n task-manager-production
```

## Monitoring and Alerts

### Key Metrics to Watch

```promql
# High error rate
rate(http_requests_total{status=~"5.."}[5m]) > 0.01

# Slow responses
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 0.5

# Pod restarts
rate(kube_pod_container_status_restarts_total[15m]) > 0

# Memory usage
container_memory_usage_bytes / container_spec_memory_limit_bytes > 0.9

# Database connections
pg_stat_database_numbackends / pg_settings_max_connections > 0.8
```

### Alert Response Playbook

#### Critical Alerts

**PodCrashLooping**
```bash
# 1. Check logs
kubectl logs <pod-name> -n task-manager-production --previous

# 2. Check events
kubectl get events --sort-by='.lastTimestamp' -n task-manager-production

# 3. Roll back if recent deployment
kubectl rollout undo deployment/<deployment-name> -n task-manager-production
```

**HighErrorRate**
```bash
# 1. Check error logs
kubectl logs -l app=backend -n task-manager-production | grep ERROR

# 2. Check recent changes
kubectl rollout history deployment/backend -n task-manager-production

# 3. Scale up if load-related
kubectl scale deployment/backend --replicas=+2 -n task-manager-production
```

## Debugging Tools

### Essential kubectl Commands

```bash
# Get all resources in namespace
kubectl get all -n task-manager-production

# Describe pod with events
kubectl describe pod <pod-name> -n task-manager-production

# Get pod logs
kubectl logs <pod-name> -n task-manager-production --follow

# Execute commands in pod
kubectl exec -it <pod-name> -n task-manager-production -- /bin/sh

# Port forward for local debugging
kubectl port-forward pod/<pod-name> 8080:8011 -n task-manager-production

# Copy files from pod
kubectl cp task-manager-production/<pod-name>:/path/to/file ./local-file

# Get resource YAML
kubectl get deployment backend -n task-manager-production -o yaml

# Watch resources
kubectl get pods -n task-manager-production --watch

# Top for pods
kubectl top pods -n task-manager-production

# Get events sorted by time
kubectl get events --sort-by='.lastTimestamp' -n task-manager-production
```

### Debugging Pods

```yaml
# debug-pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: debug
  namespace: task-manager-production
spec:
  containers:
  - name: debug
    image: nicolaka/netshoot
    command: ["/bin/bash"]
    args: ["-c", "sleep 3600"]
```

```bash
# Deploy debug pod
kubectl apply -f debug-pod.yaml

# Use debug pod
kubectl exec -it debug -n task-manager-production -- /bin/bash

# Inside debug pod:
# Test DNS
nslookup backend-service
# Test connectivity
curl http://backend-service:8011/health
# Test database
psql -h postgres-service -U taskmanager
# Network debugging
tcpdump -i any host backend-service
```

### Performance Profiling

```bash
# Node.js profiling
kubectl exec backend-pod -n task-manager-production \
  -- node --prof app.js

# Generate flame graph
kubectl cp task-manager-production/backend-pod:/isolate-*.log ./
node --prof-process isolate-*.log > profile.txt

# Database query analysis
kubectl exec -it postgres-0 -n task-manager-production \
  -- psql -U taskmanager -c "SELECT * FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;"

# Redis monitoring
kubectl exec -it redis-0 -n task-manager-production \
  -- redis-cli monitor
```

## Recovery Procedures

### Emergency Fixes

#### 1. Service Complete Failure
```bash
# Quick restart
kubectl rollout restart deployment --all -n task-manager-production

# Scale to zero and back
kubectl scale deployment --all --replicas=0 -n task-manager-production
kubectl scale deployment backend --replicas=3 -n task-manager-production
kubectl scale deployment frontend --replicas=2 -n task-manager-production
```

#### 2. Database Locked
```bash
# Kill all connections
kubectl exec -it postgres-0 -n task-manager-production -- psql -U taskmanager -c "
SELECT pg_terminate_backend(pg_stat_activity.pid)
FROM pg_stat_activity
WHERE pg_stat_activity.datname = 'taskmanager'
  AND pid <> pg_backend_pid();"

# Restart database
kubectl delete pod postgres-0 -n task-manager-production
```

#### 3. Clear Redis Cache
```bash
kubectl exec -it redis-0 -n task-manager-production \
  -- redis-cli FLUSHALL
```

## Prevention Best Practices

1. **Resource Management**
   - Always set resource requests and limits
   - Monitor resource usage trends
   - Use HPA for auto-scaling

2. **Health Checks**
   - Implement comprehensive health endpoints
   - Configure appropriate liveness and readiness probes
   - Set reasonable timeouts and thresholds

3. **Monitoring**
   - Watch key metrics continuously
   - Set up proactive alerts
   - Regular review of logs and metrics

4. **Testing**
   - Load test before production deployment
   - Chaos engineering exercises
   - Regular disaster recovery drills

5. **Documentation**
   - Keep runbooks updated
   - Document all manual interventions
   - Maintain architecture diagrams current