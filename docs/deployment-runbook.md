# Deployment Runbook

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Environment Setup](#environment-setup)
4. [Deployment Process](#deployment-process)
5. [Post-Deployment Validation](#post-deployment-validation)
6. [Rollback Procedures](#rollback-procedures)
7. [Troubleshooting](#troubleshooting)

## Overview

This runbook provides step-by-step instructions for deploying the Task Manager application to different environments (local, staging, production).

### Application Components
- **Frontend**: React application (Port 3013 locally)
- **Backend**: NestJS API (Port 8011 locally)
- **Database**: PostgreSQL (Port 5433 locally)
- **Cache**: Redis (Port 6380 locally)

### Deployment Targets
- **Local**: Docker Compose on WSL
- **Staging**: Kubernetes cluster (namespace: task-manager-staging)
- **Production**: Kubernetes cluster (namespace: task-manager-production)

## Prerequisites

### Local Development
- Docker Desktop with WSL2 integration
- Node.js 20.x
- npm 10.x
- Git
- kubectl (for K8s deployments)
- Helm 3.x

### Access Requirements
- GitHub repository access
- Docker Hub account (for image registry)
- Kubernetes cluster access
- AWS/Cloud provider credentials

## Environment Setup

### 1. Local Environment

```bash
# Clone repository
git clone https://github.com/your-org/task-manager.git
cd task-manager

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with appropriate values

# Start services with Docker Compose
docker-compose -f infra/compose.yaml up -d

# Verify services
docker-compose -f infra/compose.yaml ps
```

### 2. Staging Environment

```bash
# Set kubectl context
kubectl config use-context staging-cluster

# Create namespace if not exists
kubectl create namespace task-manager-staging

# Apply configurations
kubectl apply -f infra/kubernetes/namespaces/namespaces.yaml
kubectl apply -f infra/kubernetes/configmaps/
kubectl apply -f infra/kubernetes/secrets/
```

### 3. Production Environment

```bash
# Set kubectl context
kubectl config use-context production-cluster

# Create namespace if not exists
kubectl create namespace task-manager-production

# Apply configurations (use production values)
kubectl apply -f infra/kubernetes/namespaces/namespaces.yaml
kubectl apply -f infra/kubernetes/configmaps/ --namespace=task-manager-production
kubectl apply -f infra/kubernetes/secrets/ --namespace=task-manager-production
```

## Deployment Process

### Step 1: Pre-Deployment Checks

```bash
# Check cluster health
kubectl get nodes
kubectl get pods --all-namespaces | grep -v Running

# Check resource availability
kubectl top nodes

# Verify images are available
docker pull your-registry/backend:latest
docker pull your-registry/frontend:latest
```

### Step 2: Database Migration

```bash
# For staging/production with managed database
kubectl run migration --image=your-registry/backend:latest \
  --rm -it --restart=Never \
  --namespace=task-manager-staging \
  -- npm run migration:run

# For local
docker-compose -f infra/compose.yaml exec backend npm run migration:run
```

### Step 3: Deploy Backend

```bash
# Using kubectl
kubectl apply -f infra/kubernetes/deployments/backend.yaml \
  --namespace=task-manager-staging

# Using Helm
helm upgrade --install backend ./infra/helm/backend \
  --namespace=task-manager-staging \
  --values=./infra/helm/backend/values.staging.yaml

# Wait for rollout
kubectl rollout status deployment/backend \
  --namespace=task-manager-staging
```

### Step 4: Deploy Frontend

```bash
# Using kubectl
kubectl apply -f infra/kubernetes/deployments/frontend.yaml \
  --namespace=task-manager-staging

# Using Helm
helm upgrade --install frontend ./infra/helm/frontend \
  --namespace=task-manager-staging \
  --values=./infra/helm/frontend/values.staging.yaml

# Wait for rollout
kubectl rollout status deployment/frontend \
  --namespace=task-manager-staging
```

### Step 5: Configure Ingress

```bash
# Apply ingress rules
kubectl apply -f infra/kubernetes/ingress/ingress.yaml \
  --namespace=task-manager-staging

# Verify ingress
kubectl get ingress --namespace=task-manager-staging
```

### Step 6: Apply Security Policies

```bash
# Network policies
kubectl apply -f infra/kubernetes/security/network-policy.yaml \
  --namespace=task-manager-staging

# Pod security policies
kubectl apply -f infra/kubernetes/security/pod-security-policy.yaml
```

## Post-Deployment Validation

### 1. Health Checks

```bash
# Check pod status
kubectl get pods --namespace=task-manager-staging

# Check service endpoints
kubectl get endpoints --namespace=task-manager-staging

# Test health endpoints
curl https://api-staging.taskmanager.com/health
curl https://staging.taskmanager.com/
```

### 2. Functionality Tests

```bash
# Run smoke tests
npm run test:e2e:staging

# Test authentication
curl -X POST https://api-staging.taskmanager.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpass"}'
```

### 3. Performance Validation

```bash
# Run basic load test
cd loadtest
./run-tests.sh auth staging

# Check response times
kubectl logs -f deployment/backend --namespace=task-manager-staging | grep "response time"
```

### 4. Monitoring Verification

```bash
# Check Prometheus metrics
kubectl port-forward svc/prometheus 9090:9090 --namespace=monitoring
# Open http://localhost:9090

# Check application metrics
curl https://api-staging.taskmanager.com/metrics
```

## Rollback Procedures

### Immediate Rollback (< 5 minutes)

```bash
# Rollback deployment
kubectl rollout undo deployment/backend \
  --namespace=task-manager-staging

kubectl rollout undo deployment/frontend \
  --namespace=task-manager-staging

# Check status
kubectl rollout status deployment/backend \
  --namespace=task-manager-staging
```

### Version-Specific Rollback

```bash
# Check rollout history
kubectl rollout history deployment/backend \
  --namespace=task-manager-staging

# Rollback to specific revision
kubectl rollout undo deployment/backend \
  --to-revision=3 \
  --namespace=task-manager-staging
```

### Database Rollback

```bash
# Run down migration
kubectl run migration-rollback \
  --image=your-registry/backend:previous-version \
  --rm -it --restart=Never \
  --namespace=task-manager-staging \
  -- npm run migration:revert
```

## Troubleshooting

### Common Issues

#### 1. Pods Not Starting

```bash
# Check pod events
kubectl describe pod <pod-name> --namespace=task-manager-staging

# Check logs
kubectl logs <pod-name> --namespace=task-manager-staging

# Common causes:
# - Image pull errors: Check registry credentials
# - Resource limits: Check node capacity
# - Configuration errors: Verify ConfigMaps/Secrets
```

#### 2. Database Connection Issues

```bash
# Test database connectivity
kubectl run -it --rm debug --image=postgres:14 \
  --restart=Never --namespace=task-manager-staging \
  -- psql -h postgres-service -U taskmanager -d taskmanager

# Check database pod
kubectl logs deployment/postgres --namespace=task-manager-staging
```

#### 3. Service Discovery Issues

```bash
# Check service DNS
kubectl run -it --rm debug --image=busybox \
  --restart=Never --namespace=task-manager-staging \
  -- nslookup backend-service

# Check endpoints
kubectl get endpoints backend-service \
  --namespace=task-manager-staging
```

#### 4. Ingress Not Working

```bash
# Check ingress controller
kubectl get pods --namespace=ingress-nginx

# Check ingress configuration
kubectl describe ingress task-manager-ingress \
  --namespace=task-manager-staging

# Test from inside cluster
kubectl run -it --rm debug --image=curlimages/curl \
  --restart=Never --namespace=task-manager-staging \
  -- curl http://backend-service:8011/health
```

### Emergency Procedures

#### Complete Environment Reset

```bash
# Scale down all deployments
kubectl scale deployment --all --replicas=0 \
  --namespace=task-manager-staging

# Delete and recreate
kubectl delete namespace task-manager-staging
kubectl create namespace task-manager-staging

# Redeploy from scratch
./scripts/deploy-staging.sh
```

#### Emergency Database Backup

```bash
# Create backup pod
kubectl run postgres-backup --image=postgres:14 \
  --namespace=task-manager-staging \
  -- pg_dump -h postgres-service -U taskmanager taskmanager > backup.sql

# Copy backup locally
kubectl cp task-manager-staging/postgres-backup:/backup.sql ./backup.sql
```

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing in CI/CD
- [ ] Security scans completed
- [ ] Database migrations tested
- [ ] Change approval obtained
- [ ] Rollback plan documented
- [ ] Team notified of deployment window

### During Deployment
- [ ] Services deployed in correct order
- [ ] Health checks passing
- [ ] No error spike in logs
- [ ] Metrics within normal range
- [ ] SSL certificates valid

### Post-Deployment
- [ ] Smoke tests passing
- [ ] Performance metrics acceptable
- [ ] Monitoring alerts configured
- [ ] Documentation updated
- [ ] Team notified of completion

## Contact Information

### Escalation Path
1. **Level 1**: DevOps Team - devops@company.com
2. **Level 2**: Platform Lead - platform-lead@company.com
3. **Level 3**: CTO - cto@company.com

### On-Call Rotation
Check PagerDuty or OpsGenie for current on-call engineer.

### Useful Links
- [Kubernetes Dashboard](https://k8s-dashboard.company.com)
- [Grafana Monitoring](https://grafana.company.com)
- [Prometheus Alerts](https://prometheus.company.com)
- [Application Logs](https://logs.company.com)
- [CI/CD Pipeline](https://github.com/your-org/task-manager/actions)