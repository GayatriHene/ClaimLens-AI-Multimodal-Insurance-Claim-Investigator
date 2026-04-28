# ClaimLens AI Backend - Deployment & Operations Guide

## Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Docker Deployment](#docker-deployment)
3. [Production Setup](#production-setup)
4. [Database Migrations](#database-migrations)
5. [Monitoring & Logging](#monitoring--logging)
6. [Security Checklist](#security-checklist)
7. [Troubleshooting](#troubleshooting)

---

## Local Development Setup

### Prerequisites
- Python 3.11+
- Docker & Docker Compose
- Git

### Step 1: Clone and Setup

```bash
# Clone repository
cd claim-lens-ai-backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env
```

### Step 2: Start Services

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Verify services are running
docker-compose ps
```

### Step 3: Initialize Database

```bash
# Create tables and indexes
alembic upgrade head

# Seed test data
python seed.py
```

### Step 4: Run Development Server

```bash
# Start FastAPI development server
uvicorn app.main:app --reload

# API will be available at http://localhost:8000
# Swagger docs at http://localhost:8000/docs
```

---

## Docker Deployment

### Build Docker Image

```bash
# Build image
docker build -t claimlens-api:latest .

# Tag for registry
docker tag claimlens-api:latest your-registry.azurecr.io/claimlens-api:latest
```

### Run Container

```bash
# Run with docker
docker run -d \
  --name claimlens-api \
  -p 8000:8000 \
  -e DATABASE_URL="postgresql+asyncpg://user:pass@db:5432/claimlens_db" \
  -e S3_ACCESS_KEY="your-key" \
  -e S3_SECRET_KEY="your-secret" \
  claimlens-api:latest
```

### Docker Compose Stack

```bash
# Start entire stack (API + Postgres + Redis)
docker-compose -f docker-compose.yml up -d

# Stop stack
docker-compose down

# View logs
docker-compose logs -f
```

---

## Production Setup

### AWS Deployment (Recommended)

#### 1. Database Setup

**Using Amazon RDS:**

```bash
# Create RDS PostgreSQL instance
# - Engine: PostgreSQL 14+
# - Instance class: db.t3.small or larger
# - Multi-AZ: Yes (for production)
# - Storage: 100GB, encrypted
# - Backup: 30-day retention

# After RDS creation, update DATABASE_URL:
DATABASE_URL=postgresql+asyncpg://admin:password@rds-instance.c...amazonaws.com:5432/claimlens_db
```

#### 2. S3 Bucket Setup

```bash
# Create S3 bucket
aws s3api create-bucket \
  --bucket claimlens-evidence \
  --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket claimlens-evidence \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket claimlens-evidence \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

# Block public access
aws s3api put-public-access-block \
  --bucket claimlens-evidence \
  --public-access-block-configuration \
    BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

#### 3. IAM Role Setup

```bash
# Create IAM role for EC2/ECS
# Permissions:
# - s3:GetObject
# - s3:PutObject
# - s3:DeleteObject
# - rds-db:connect

# Update .env with IAM credentials
S3_ACCESS_KEY=AKIA...
S3_SECRET_KEY=...
```

#### 4. ECS/Fargate Deployment

```bash
# Create ECS cluster
aws ecs create-cluster --cluster-name claimlens-prod

# Register task definition (use docker-compose)
aws ecs register-task-definition \
  --cli-input-json file://task-definition.json

# Create service
aws ecs create-service \
  --cluster claimlens-prod \
  --service-name claimlens-api \
  --task-definition claimlens-api:1 \
  --desired-count 2
```

#### 5. Load Balancer Setup

```bash
# Create Application Load Balancer
aws elbv2 create-load-balancer \
  --name claimlens-alb \
  --scheme internet-facing

# Create target group
aws elbv2 create-target-group \
  --name claimlens-api-tg \
  --protocol HTTP \
  --port 8000
```

#### 6. CloudFront Distribution

```bash
# Create distribution for S3 bucket
aws cloudfront create-distribution \
  --distribution-config file://cf-config.json
```

### Azure Deployment

```bash
# Create resource group
az group create --name claimlens-rg --location eastus

# Create App Service Plan
az appservice plan create \
  --name claimlens-plan \
  --resource-group claimlens-rg \
  --sku B2

# Create Web App
az webapp create \
  --resource-group claimlens-rg \
  --plan claimlens-plan \
  --name claimlens-api

# Set environment variables
az webapp config appsettings set \
  --name claimlens-api \
  --resource-group claimlens-rg \
  --settings \
    DATABASE_URL="..." \
    S3_ACCESS_KEY="..." \
    SECRET_KEY="..."
```

---

## Database Migrations

### Creating Migrations

```bash
# Create a new migration
alembic revision --autogenerate -m "Add claim status history"

# Edit the migration file in migrations/versions/

# Review changes
alembic downgrade -1  # Test rollback
alembic upgrade head  # Test upgrade
```

### Running Migrations

```bash
# Check current database version
alembic current

# Upgrade to latest
alembic upgrade head

# Downgrade by 1 revision
alembic downgrade -1

# Downgrade to specific revision
alembic downgrade 001

# Show migration history
alembic history
```

### Backup Before Migration

```bash
# Backup PostgreSQL database
pg_dump claimlens_db -h localhost -U claimlens_user > backup.sql

# Restore if needed
psql claimlens_db -h localhost -U claimlens_user < backup.sql
```

---

## Monitoring & Logging

### Application Logging

```python
# Use structured logging
import logging
import json

logger = logging.getLogger(__name__)

# JSON logs for CloudWatch/ELK
logging.basicConfig(
    format='%(levelname)s - %(asctime)s - %(message)s',
    level=logging.INFO
)
```

### Monitoring Metrics

**Key metrics to monitor:**
- API response time (p50, p95, p99)
- Database query time
- S3 upload/download latency
- Error rate
- Active connections
- Database size growth

### CloudWatch Integration

```python
# AWS CloudWatch integration
import boto3

cloudwatch = boto3.client('cloudwatch')

# Put custom metric
cloudwatch.put_metric_data(
    Namespace='ClaimLens',
    MetricData=[{
        'MetricName': 'APIResponseTime',
        'Value': 123,
        'Unit': 'Milliseconds'
    }]
)
```

### Logging to CloudWatch

```python
# Using watchtower
import watchtower
import logging

logger = logging.getLogger(__name__)
logger.addHandler(watchtower.CloudWatchLogHandler())
```

---

## Security Checklist

### Authentication & Authorization
- [ ] Change SECRET_KEY in production
- [ ] Use strong passwords for database users
- [ ] Enable OTP delivery (Twilio/AWS SNS)
- [ ] Implement rate limiting
- [ ] Add request validation middleware
- [ ] Enable CORS for frontend domain only

### Database Security
- [ ] Use RDS with SSL/TLS
- [ ] Enable database encryption at rest
- [ ] Restrict security group to app instances
- [ ] Enable automatic backups
- [ ] Use strong DB passwords (20+ chars)
- [ ] Enable database audit logging
- [ ] Regular backups to separate region

### S3 Security
- [ ] Enable bucket encryption
- [ ] Block public access
- [ ] Enable versioning
- [ ] Set lifecycle policies
- [ ] Use IAM roles (not access keys)
- [ ] Enable access logging
- [ ] Use presigned URLs for temporary access
- [ ] Set object expiry on evidence files

### API Security
- [ ] Enable HTTPS/TLS
- [ ] Set security headers (HSTS, CSP, etc.)
- [ ] Implement rate limiting
- [ ] Add request size limits
- [ ] Sanitize input data
- [ ] Use parameterized queries (SQLAlchemy ORM)
- [ ] Enable CORS with specific origins
- [ ] Add request logging

### Infrastructure Security
- [ ] Use VPC with private subnets
- [ ] Security groups: minimal access
- [ ] NACLs for additional filtering
- [ ] WAF (Web Application Firewall)
- [ ] DDoS protection (AWS Shield)
- [ ] Encryption in transit (TLS)
- [ ] Regular security updates

### Operational Security
- [ ] Secrets management (AWS Secrets Manager)
- [ ] Audit logging and monitoring
- [ ] Regular security audits
- [ ] Penetration testing quarterly
- [ ] Security incident response plan
- [ ] Team access controls
- [ ] Least privilege principle
- [ ] Regular backups (tested)

---

## Performance Optimization

### Database Optimization

```python
# Connection pooling
from sqlalchemy.pool import QueuePool

engine = create_async_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=20,
    max_overflow=40,
)
```

### Caching Strategy

```python
# Redis caching
import redis
from functools import wraps

redis_client = redis.Redis(host='localhost', port=6379, db=0)

def cache_result(expiry=3600):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}:{args}:{kwargs}"
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
            
            result = await func(*args, **kwargs)
            redis_client.setex(cache_key, expiry, json.dumps(result))
            return result
        return wrapper
    return decorator
```

### Query Optimization

```python
# Use select() to load relationships efficiently
from sqlalchemy import select, joinedload

# Bad: N+1 queries
claims = await session.execute(select(Claim))
for claim in claims:
    customer = claim.customer  # Extra query per claim

# Good: Single query with join
claims = await session.execute(
    select(Claim).options(joinedload(Claim.customer))
)
```

---

## Troubleshooting

### Common Issues

#### Database Connection Errors

```bash
# Check PostgreSQL is running
docker-compose ps

# Verify connection
psql -h localhost -U claimlens_user -d claimlens_db -c "SELECT 1"

# Check environment variable
echo $DATABASE_URL

# Restart database
docker-compose restart postgres
```

#### S3 Connection Errors

```python
# Test S3 connection
import boto3
s3 = boto3.client('s3')
s3.list_buckets()  # Should list buckets

# Check IAM credentials
# Check bucket exists and is accessible
# Check region configuration
```

#### High API Response Time

```python
# Enable query logging
sqlalchemy.engine.Engine.enable_logging()

# Profile requests
from pyinstrument import Profiler
profiler = Profiler()

# Check slow queries
# Optimize database indexes
# Enable Redis caching
# Scale to more instances
```

#### Out of Memory

```bash
# Check container memory usage
docker stats claimlens-api

# Increase memory limit in docker-compose
# services:
#   api:
#     mem_limit: 2g

# Check for memory leaks in application
# Implement connection pooling
# Clear old data/logs
```

### Log Analysis

```bash
# View application logs
docker-compose logs api

# Follow logs in real-time
docker-compose logs -f api

# Filter by error level
docker-compose logs api | grep ERROR

# Export logs
docker-compose logs api > app.log
```

### Performance Profiling

```bash
# Install py-spy
pip install py-spy

# Profile running application
py-spy record -o profile.svg --pid <PID>

# Analyze profile
# Check for hot functions and optimization opportunities
```

---

## Scaling Strategy

### Horizontal Scaling

```bash
# Use load balancer to distribute traffic
# Run multiple API instances
# Use read replicas for database

# Update docker-compose for multiple instances
# docker-compose up -d --scale api=3
```

### Vertical Scaling

```bash
# Increase instance size (CPU/RAM)
# Optimize code and queries
# Use caching effectively
```

### Database Scaling

```bash
# Read replicas for reporting/analytics
# Sharding for very large datasets
# Partitioning by claim date
```

---

## Backup & Recovery

### Database Backups

```bash
# Automated daily backups via RDS
# Manual backup
aws rds create-db-snapshot \
  --db-instance-identifier claimlens-db \
  --db-snapshot-identifier claimlens-backup-2026-02-03

# Point-in-time restore
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier claimlens-db-restored \
  --db-snapshot-identifier claimlens-backup-2026-02-03
```

### S3 Backups

```bash
# Cross-region replication
aws s3api put-bucket-replication \
  --bucket claimlens-evidence \
  --replication-configuration file://replication.json

# Versioning enables recovery
# Test restore procedure regularly
```

---

## Health Checks

```bash
# Endpoint for load balancer health check
GET /health

# Response:
# {
#   "status": "healthy",
#   "app": "ClaimLens AI"
# }
```

---

## Updating & Rollback

```bash
# Blue-green deployment strategy
# Deploy new version to separate environment
# Run tests and smoke tests
# Switch traffic to new version
# Keep old version running for rollback

# Quick rollback
docker-compose down
docker-compose up -d  # Pulls previous image
```

---

## Cost Optimization

- Use spot instances for non-critical workloads
- Right-size RDS instance
- Enable S3 intelligent tiering
- Archive old claims to Glacier
- Use CloudFront for S3 acceleration
- Set up budget alerts

---

## Support & Documentation

For issues or questions:
1. Check troubleshooting section
2. Review logs
3. Contact infrastructure team
4. Create GitHub issue with details

---

Last Updated: 2026-02-03
