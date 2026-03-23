# Disaster Recovery Plan

## Executive Summary

This document outlines the disaster recovery (DR) procedures for the Task Manager application. It covers various failure scenarios and provides step-by-step recovery instructions to minimize downtime and data loss.

### Key Metrics
- **RTO (Recovery Time Objective)**: 2 hours
- **RPO (Recovery Point Objective)**: 1 hour
- **Backup Frequency**: Every 6 hours
- **Backup Retention**: 30 days

## Disaster Scenarios

### Severity Levels

| Level | Description | Response Time | Examples |
|-------|------------|---------------|----------|
| **Critical (P1)** | Complete service outage | < 15 minutes | Database failure, cluster down |
| **High (P2)** | Major functionality impaired | < 1 hour | Backend service down, authentication broken |
| **Medium (P3)** | Partial functionality affected | < 4 hours | Frontend issues, performance degradation |
| **Low (P4)** | Minor issues | < 24 hours | UI glitches, non-critical features |

## Recovery Procedures

### Scenario 1: Complete Database Failure

#### Detection
- Prometheus alert: `PostgresDatabaseDown`
- Application errors: "Database connection failed"
- Health check failures

#### Recovery Steps

1. **Immediate Response** (0-5 minutes)
```bash
# Check database status
kubectl get pods -l app=postgres --namespace=task-manager-production
kubectl logs -l app=postgres --namespace=task-manager-production --tail=100

# Check persistent volume
kubectl get pvc --namespace=task-manager-production
```

2. **Failover to Replica** (5-15 minutes)
```bash
# If using managed database (RDS/CloudSQL)
# Promote read replica to master
aws rds promote-read-replica \
  --db-instance-identifier taskmanager-replica-1

# Update connection string in ConfigMap
kubectl edit configmap backend-config \
  --namespace=task-manager-production

# Restart backend pods
kubectl rollout restart deployment/backend \
  --namespace=task-manager-production
```

3. **Restore from Backup** (15-60 minutes)
```bash
# Find latest backup
aws s3 ls s3://taskmanager-backups/ --recursive | sort | tail -5

# Create new database instance
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier taskmanager-restored \
  --db-snapshot-identifier taskmanager-backup-20240323-0600

# Wait for instance to be available
aws rds wait db-instance-available \
  --db-instance-identifier taskmanager-restored

# Update application configuration
kubectl set env deployment/backend \
  DATABASE_HOST=taskmanager-restored.region.rds.amazonaws.com \
  --namespace=task-manager-production
```

4. **Data Validation**
```bash
# Connect to restored database
kubectl run -it --rm psql --image=postgres:14 \
  --restart=Never --namespace=task-manager-production \
  -- psql -h $DATABASE_HOST -U taskmanager

# Run validation queries
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM tasks;
SELECT MAX(created_at) FROM audit_logs;
```

### Scenario 2: Kubernetes Cluster Failure

#### Detection
- Unable to access kubectl API
- All services unreachable
- Cloud provider alerts

#### Recovery Steps

1. **Switch to DR Cluster** (0-30 minutes)
```bash
# Switch kubectl context to DR cluster
kubectl config use-context dr-cluster

# Deploy application to DR cluster
helm install task-manager ./infra/helm/task-manager \
  --namespace=task-manager-dr \
  --values=./infra/helm/task-manager/values.dr.yaml

# Update DNS to point to DR cluster
aws route53 change-resource-record-sets \
  --hosted-zone-id Z123456789 \
  --change-batch file://dr-dns-update.json
```

2. **Restore Primary Cluster** (30-120 minutes)
```bash
# Recreate cluster using Terraform
cd infra/terraform
terraform init
terraform apply -auto-approve

# Restore application state
kubectl apply -f infra/kubernetes/ --recursive
```

### Scenario 3: Data Corruption

#### Detection
- Data integrity check failures
- User reports of incorrect data
- Audit log anomalies

#### Recovery Steps

1. **Identify Corruption Scope**
```bash
# Run integrity checks
kubectl exec -it postgres-0 --namespace=task-manager-production \
  -- psql -U taskmanager -c "SELECT pg_catalog.pg_check_database();"

# Check specific tables
SELECT COUNT(*) FROM tasks WHERE updated_at < created_at;
SELECT * FROM users WHERE email IS NULL OR email = '';
```

2. **Point-in-Time Recovery**
```bash
# Determine corruption time
# Review audit logs and error logs

# Restore to point before corruption
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier taskmanager-prod \
  --target-db-instance-identifier taskmanager-pitr \
  --restore-time 2024-03-23T10:00:00.000Z

# Verify restored data
kubectl run -it --rm verify --image=postgres:14 \
  --restart=Never -- psql -h taskmanager-pitr.region.rds.amazonaws.com
```

3. **Data Reconciliation**
```sql
-- Compare data between corrupted and restored
-- Export good records
COPY (SELECT * FROM tasks WHERE created_at < '2024-03-23 10:00:00')
TO '/tmp/tasks_good.csv' CSV HEADER;

-- Import into production
COPY tasks FROM '/tmp/tasks_good.csv' CSV HEADER;
```

### Scenario 4: Security Breach

#### Detection
- Unusual access patterns
- Unauthorized data modifications
- Security scanner alerts

#### Recovery Steps

1. **Immediate Containment**
```bash
# Isolate affected pods
kubectl label pods -l app=backend \
  quarantine=true \
  --namespace=task-manager-production

# Apply network policy to block external access
kubectl apply -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: emergency-lockdown
  namespace: task-manager-production
spec:
  podSelector:
    matchLabels:
      quarantine: "true"
  policyTypes:
  - Ingress
  - Egress
EOF
```

2. **Rotate Credentials**
```bash
# Generate new database password
NEW_DB_PASS=$(openssl rand -base64 32)

# Update database password
aws rds modify-db-instance \
  --db-instance-identifier taskmanager-prod \
  --master-user-password "$NEW_DB_PASS" \
  --apply-immediately

# Update Kubernetes secrets
kubectl create secret generic db-credentials \
  --from-literal=password="$NEW_DB_PASS" \
  --namespace=task-manager-production \
  --dry-run=client -o yaml | kubectl apply -f -

# Rotate JWT secrets
NEW_JWT_SECRET=$(openssl rand -base64 64)
kubectl create secret generic jwt-secret \
  --from-literal=secret="$NEW_JWT_SECRET" \
  --namespace=task-manager-production \
  --dry-run=client -o yaml | kubectl apply -f -

# Restart all pods
kubectl rollout restart deployment --all \
  --namespace=task-manager-production
```

3. **Audit and Remediation**
```bash
# Export audit logs
kubectl logs -l app=backend \
  --namespace=task-manager-production \
  --since=24h > security-incident-logs.txt

# Check for unauthorized changes
git diff HEAD~10..HEAD
kubectl diff -f infra/kubernetes/

# Run security scan
trivy image your-registry/backend:latest
trivy image your-registry/frontend:latest
```

## Backup Procedures

### Automated Backups

#### Database Backups
```yaml
# cronjob for database backups
apiVersion: batch/v1
kind: CronJob
metadata:
  name: postgres-backup
  namespace: task-manager-production
spec:
  schedule: "0 */6 * * *"  # Every 6 hours
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: postgres-backup
            image: postgres:14
            command:
            - /bin/bash
            - -c
            - |
              DATE=$(date +%Y%m%d-%H%M%S)
              pg_dump -h $DATABASE_HOST -U $DATABASE_USER $DATABASE_NAME | \
                gzip > /backup/taskmanager-$DATE.sql.gz
              aws s3 cp /backup/taskmanager-$DATE.sql.gz \
                s3://taskmanager-backups/postgres/
```

#### Application State Backup
```bash
# Backup Kubernetes resources
kubectl get all,configmap,secret,ingress \
  --namespace=task-manager-production \
  -o yaml > k8s-backup-$(date +%Y%m%d).yaml

# Backup persistent volumes
for pvc in $(kubectl get pvc -n task-manager-production -o name); do
  kubectl exec -it postgres-0 -n task-manager-production -- \
    tar czf /backup/${pvc##*/}.tar.gz /data
done
```

### Manual Backup Process

```bash
# 1. Database backup
kubectl exec -it postgres-0 --namespace=task-manager-production \
  -- pg_dump -U taskmanager taskmanager > backup-manual-$(date +%Y%m%d).sql

# 2. Redis backup
kubectl exec -it redis-0 --namespace=task-manager-production \
  -- redis-cli BGSAVE

# 3. File uploads backup
kubectl cp task-manager-production/backend-0:/app/uploads \
  ./backup-uploads-$(date +%Y%m%d)

# 4. Configuration backup
kubectl get configmap,secret --namespace=task-manager-production \
  -o yaml > config-backup-$(date +%Y%m%d).yaml

# 5. Upload to secure storage
aws s3 sync ./backups s3://taskmanager-backups/manual/
```

## Testing Procedures

### DR Drill Schedule
- **Monthly**: Backup restoration test
- **Quarterly**: Failover simulation
- **Annually**: Full DR exercise

### Test Scenarios

#### 1. Backup Restoration Test
```bash
# Create test namespace
kubectl create namespace dr-test

# Restore database to test instance
pg_restore -h test-db.local -U postgres -d testdb \
  backup-20240323.sql

# Verify data integrity
psql -h test-db.local -U postgres -d testdb \
  -c "SELECT COUNT(*) FROM users;"
```

#### 2. Failover Simulation
```bash
# Simulate primary failure
kubectl scale deployment backend --replicas=0 \
  --namespace=task-manager-production

# Monitor failover
watch kubectl get pods --namespace=task-manager-dr

# Verify service availability
curl https://dr.taskmanager.com/health
```

## Communication Plan

### Incident Communication

#### Internal Communication
1. **Initial Alert** (0-5 minutes)
   - Slack: #incidents channel
   - PagerDuty escalation
   - Email: incidents@company.com

2. **Status Updates** (Every 30 minutes)
   - Slack updates
   - Status page updates
   - Executive briefing if P1

#### External Communication
1. **Customer Notification** (Within 15 minutes for P1)
   - Status page: status.taskmanager.com
   - Twitter: @TaskManagerStatus
   - Email to affected customers

2. **Post-Incident Report** (Within 24 hours)
   - Root cause analysis
   - Timeline of events
   - Preventive measures

### Contact List

| Role | Name | Phone | Email | Escalation Level |
|------|------|-------|-------|-----------------|
| DevOps Lead | John Doe | +1-555-0001 | john@company.com | L1 |
| Backend Lead | Jane Smith | +1-555-0002 | jane@company.com | L1 |
| Platform Architect | Bob Johnson | +1-555-0003 | bob@company.com | L2 |
| VP Engineering | Alice Brown | +1-555-0004 | alice@company.com | L3 |
| CTO | Charlie Wilson | +1-555-0005 | charlie@company.com | L4 |

## Recovery Validation

### Post-Recovery Checklist

#### System Checks
- [ ] All pods running and healthy
- [ ] Database connections stable
- [ ] Redis cache operational
- [ ] Background jobs processing
- [ ] Email notifications working

#### Data Validation
- [ ] User count matches expected
- [ ] Recent transactions present
- [ ] Audit logs continuous
- [ ] No data corruption errors

#### Performance Validation
- [ ] Response times < 200ms p95
- [ ] CPU usage < 70%
- [ ] Memory usage < 80%
- [ ] No error spikes

#### Security Validation
- [ ] All secrets rotated
- [ ] Network policies enforced
- [ ] SSL certificates valid
- [ ] No unauthorized access

## Lessons Learned

### Recent Incidents

#### Incident 2024-03-15: Database Connection Pool Exhaustion
- **Cause**: Leaked connections in backend code
- **Impact**: 30-minute partial outage
- **Resolution**: Increased pool size, added connection timeout
- **Prevention**: Added connection monitoring, code review

#### Incident 2024-02-28: Redis Memory Overflow
- **Cause**: Missing TTL on cache entries
- **Impact**: Cache failures, slow responses
- **Resolution**: Flushed cache, set memory limits
- **Prevention**: Implemented cache eviction policy

## Appendices

### A. Backup Retention Policy
- Daily backups: 7 days
- Weekly backups: 4 weeks
- Monthly backups: 12 months
- Yearly backups: 7 years

### B. Recovery Time Estimates
- Database restoration: 30-60 minutes
- Cluster rebuild: 60-120 minutes
- Full DR failover: 15-30 minutes
- Data validation: 30-60 minutes

### C. Automation Scripts
Located in `/infra/scripts/dr/`:
- `backup-database.sh`: Automated database backup
- `restore-database.sh`: Database restoration
- `failover-dr.sh`: Automated DR failover
- `validate-recovery.sh`: Post-recovery validation

### D. Third-Party Dependencies
- AWS RDS: Database hosting
- AWS S3: Backup storage
- CloudFlare: CDN and DDoS protection
- PagerDuty: Incident management
- Datadog: Monitoring and alerting