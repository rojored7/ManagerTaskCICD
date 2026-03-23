#!/bin/bash
set -e

# Task Manager Staging Deployment Script
# This script deploys the Task Manager application to Kubernetes staging environment

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
NAMESPACE="taskmanager-staging"
HELM_RELEASE="taskmanager"
CHART_PATH="./infra/helm/taskmanager"
VALUES_FILE="./infra/helm/taskmanager/values.yaml"
TIMEOUT="10m"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_prerequisites() {
    log_info "Checking prerequisites..."

    # Check kubectl
    if ! command -v kubectl &> /dev/null; then
        log_error "kubectl is not installed"
        exit 1
    fi

    # Check helm
    if ! command -v helm &> /dev/null; then
        log_error "helm is not installed"
        exit 1
    fi

    # Check cluster connectivity
    if ! kubectl cluster-info &> /dev/null; then
        log_error "Cannot connect to Kubernetes cluster"
        exit 1
    fi

    log_info "All prerequisites met"
}

create_namespace() {
    log_info "Creating namespace if not exists..."
    kubectl apply -f infra/kubernetes/namespaces/namespaces.yaml
}

apply_secrets() {
    log_info "Applying secrets..."

    # Check if using sealed secrets or dev secrets
    if [ -f "infra/kubernetes/secrets/sealed-secrets.yaml" ]; then
        kubectl apply -f infra/kubernetes/secrets/sealed-secrets.yaml -n $NAMESPACE
    else
        log_warning "Using development secrets - NOT FOR PRODUCTION"
        kubectl apply -f infra/kubernetes/secrets/ -n $NAMESPACE
    fi
}

apply_configmaps() {
    log_info "Applying ConfigMaps..."
    kubectl apply -f infra/kubernetes/configmaps/ -n $NAMESPACE
}

deploy_with_helm() {
    log_info "Deploying Task Manager with Helm..."

    # Update Helm dependencies
    helm dependency update $CHART_PATH

    # Deploy or upgrade the release
    helm upgrade --install $HELM_RELEASE \
        $CHART_PATH \
        --namespace $NAMESPACE \
        --values $VALUES_FILE \
        --create-namespace \
        --wait \
        --timeout $TIMEOUT \
        --atomic

    if [ $? -eq 0 ]; then
        log_info "Helm deployment successful"
    else
        log_error "Helm deployment failed"
        exit 1
    fi
}

verify_deployment() {
    log_info "Verifying deployment..."

    # Check backend deployment
    log_info "Checking backend deployment..."
    kubectl rollout status deployment/backend -n $NAMESPACE --timeout=5m

    # Check frontend deployment
    log_info "Checking frontend deployment..."
    kubectl rollout status deployment/frontend -n $NAMESPACE --timeout=5m

    # Check postgres statefulset
    log_info "Checking PostgreSQL statefulset..."
    kubectl rollout status statefulset/postgres -n $NAMESPACE --timeout=5m

    # Check redis statefulset
    log_info "Checking Redis statefulset..."
    kubectl rollout status statefulset/redis -n $NAMESPACE --timeout=5m

    log_info "All deployments verified successfully"
}

check_pod_health() {
    log_info "Checking pod health..."

    # Get pod status
    kubectl get pods -n $NAMESPACE -l component=taskmanager

    # Check for any pods not running
    NOT_RUNNING=$(kubectl get pods -n $NAMESPACE -l component=taskmanager \
        --field-selector=status.phase!=Running --no-headers | wc -l)

    if [ "$NOT_RUNNING" -gt 0 ]; then
        log_warning "Some pods are not running yet"
        kubectl get pods -n $NAMESPACE -l component=taskmanager --field-selector=status.phase!=Running
    else
        log_info "All pods are running"
    fi
}

apply_ingress() {
    log_info "Applying Ingress configuration..."
    kubectl apply -f infra/kubernetes/ingress/ingress.yaml -n $NAMESPACE
}

apply_autoscaling() {
    log_info "Applying HPA configuration..."
    kubectl apply -f infra/kubernetes/autoscaling/hpa.yaml -n $NAMESPACE
}

setup_monitoring() {
    log_info "Setting up monitoring..."

    # Create monitoring namespace
    kubectl create namespace taskmanager-monitoring --dry-run=client -o yaml | kubectl apply -f -

    # Apply Prometheus configuration
    kubectl apply -f infra/kubernetes/monitoring/prometheus-config.yaml

    # Apply alert rules
    kubectl apply -f infra/kubernetes/monitoring/alert-rules.yaml

    log_info "Monitoring setup complete"
}

display_endpoints() {
    log_info "Service Endpoints:"
    echo "================================================"

    # Get ingress endpoints
    INGRESS_IP=$(kubectl get ingress -n $NAMESPACE taskmanager-ingress \
        -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null || echo "pending")

    echo "Frontend URL: https://staging.taskmanager.com"
    echo "Backend API URL: https://api.staging.taskmanager.com"
    echo "Ingress IP: $INGRESS_IP"

    # Get service endpoints
    echo ""
    echo "Internal Services:"
    kubectl get svc -n $NAMESPACE -o wide

    echo "================================================"
}

display_credentials() {
    log_info "Access Credentials:"
    echo "================================================"
    echo "Database:"
    echo "  Host: postgres-service"
    echo "  Port: 5432"
    echo "  Database: taskmanager_dev"
    echo "  Username: taskmanager_user"
    echo ""
    echo "Redis:"
    echo "  Host: redis-service"
    echo "  Port: 6379"
    echo "================================================"
}

cleanup_on_failure() {
    log_error "Deployment failed, rolling back..."
    helm rollback $HELM_RELEASE -n $NAMESPACE
    exit 1
}

# Main execution
main() {
    echo "======================================"
    echo "Task Manager Staging Deployment"
    echo "======================================"
    echo "Namespace: $NAMESPACE"
    echo "Helm Release: $HELM_RELEASE"
    echo "======================================"
    echo ""

    # Set trap for cleanup on failure
    trap cleanup_on_failure ERR

    # Execute deployment steps
    check_prerequisites
    create_namespace
    apply_secrets
    apply_configmaps
    deploy_with_helm
    verify_deployment
    check_pod_health
    apply_ingress
    apply_autoscaling
    setup_monitoring

    echo ""
    display_endpoints
    echo ""
    display_credentials

    echo ""
    log_info "✅ Deployment completed successfully!"
    echo "======================================"
}

# Run main function
main "$@"