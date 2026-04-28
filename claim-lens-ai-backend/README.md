# ClaimLens AI Backend

Production-grade backend for ClaimLens AI — Multimodal Insurance Claim Investigator.

## Quick Start

### Prerequisites

- Python 3.11+
- PostgreSQL 14+
- Redis (optional, for async tasks)
- AWS Account (for S3) or MinIO (for local development)

### Installation

1. **Clone the repository and navigate to backend directory:**

```bash
cd claim-lens-ai-backend
```

2. **Create virtual environment:**

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies:**

```bash
pip install -r requirements.txt
```

4. **Set up environment variables:**

```bash
cp .env.example .env
# Edit .env with your configuration
```

5. **Start PostgreSQL and Redis:**

```bash
docker-compose up -d
```

6. **Run database migrations:**

```bash
alembic upgrade head
```

7. **Seed the database:**

```bash
python seed.py
```

8. **Start the development server:**

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

## Project Structure

```
claim-lens-ai-backend/
├── app/
│   ├── core/              # Configuration, security, constants
│   ├── db/                # Database session, base models
│   ├── models/            # SQLAlchemy models
│   ├── schemas/           # Pydantic schemas
│   ├── services/          # Business logic, CRUD operations
│   ├── api/
│   │   └── routes/        # API endpoint definitions
│   └── main.py            # FastAPI application entry point
├── migrations/            # Alembic database migrations
├── alembic.ini
├── requirements.txt
├── docker-compose.yml
├── seed.py
└── README.md
```

## Database Schema

### Core Tables

1. **customers** - Policyholder accounts
2. **investigators** - Insurance adjuster accounts
3. **insurance_companies** - Insurance company registry
4. **policies** - Insurance policies linked to customers
5. **claims** - Insurance claims
6. **evidence_files** - Uploaded evidence metadata
7. **ai_reports** - AI-generated analysis results
8. **investigator_actions** - Audit trail of investigator actions
9. **claim_assignments** - Claim assignment history

### Key Features

- Multi-tenant architecture with data isolation
- Full audit trail with investigator actions
- S3 integration for secure file storage
- JWT authentication with OTP support
- Async operations with SQLAlchemy 2.0
- Alembic migration management

## API Endpoints

### Authentication

- `POST /api/auth/customer/request-otp` - Request OTP for customer
- `POST /api/auth/customer/verify-otp` - Verify OTP and get tokens
- `POST /api/auth/investigator/request-otp` - Request OTP for investigator
- `POST /api/auth/investigator/verify-otp` - Verify OTP and get tokens

### Customers

- `POST /api/customers/` - Create customer
- `GET /api/customers/me` - Get current customer profile
- `GET /api/customers/{customer_id}` - Get customer by ID
- `PUT /api/customers/{customer_id}` - Update customer
- `DELETE /api/customers/{customer_id}` - Delete customer

### Investigators

- `POST /api/investigators/` - Create investigator
- `GET /api/investigators/{investigator_id}` - Get investigator
- `GET /api/investigators/` - List all investigators
- `GET /api/investigators/available/list` - List available investigators
- `PUT /api/investigators/{investigator_id}` - Update investigator
- `DELETE /api/investigators/{investigator_id}` - Delete investigator

### Claims

- `POST /api/claims/` - Create claim
- `GET /api/claims/{claim_id}` - Get claim
- `GET /api/claims/customer/{customer_id}` - Get customer claims
- `GET /api/claims/investigator/{investigator_id}` - Get investigator claims
- `PUT /api/claims/{claim_id}` - Update claim
- `POST /api/claims/{claim_id}/submit` - Submit claim
- `POST /api/claims/{claim_id}/assign-investigator` - Assign investigator
- `DELETE /api/claims/{claim_id}` - Delete claim

### Storage / Evidence

- `POST /api/storage/presign-upload` - Get presigned upload URL
- `POST /api/storage/{claim_id}/evidence/confirm` - Confirm file upload
- `GET /api/storage/{claim_id}/evidence` - Get claim evidence files
- `GET /api/storage/evidence/{file_id}` - Get evidence file details
- `DELETE /api/storage/evidence/{file_id}` - Delete evidence file

### Investigator Portal

- `GET /api/investigator-portal/dashboard/{investigator_id}` - Get dashboard
- `GET /api/investigator-portal/{investigator_id}/claims/{claim_id}/details` - Get claim details
- `POST /api/investigator-portal/{investigator_id}/claims/{claim_id}/actions` - Add action
- `GET /api/investigator-portal/{investigator_id}/claims/{claim_id}/actions` - Get actions

## Configuration

### Environment Variables

See `.env.example` for all available configuration options.

Key configurations:
- `DATABASE_URL` - PostgreSQL connection string
- `S3_ENDPOINT_URL`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` - S3 configuration
- `SECRET_KEY` - JWT secret (change in production)
- `ENVIRONMENT` - development/staging/production

### S3 Configuration

**AWS S3:**
```env
S3_ENDPOINT_URL=https://s3.amazonaws.com
S3_ACCESS_KEY=your-aws-key
S3_SECRET_KEY=your-aws-secret
S3_BUCKET_NAME=claimlens-evidence
S3_REGION=us-east-1
```

**MinIO (Local):**
```env
S3_ENDPOINT_URL=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET_NAME=claimlens-evidence
S3_REGION=us-east-1
```

## Development

### Running Tests

```bash
pytest
```

### Code Quality

```bash
# Format code
black .

# Lint
flake8 .

# Type checking
mypy .

# Import sorting
isort .
```

### Database Migrations

```bash
# Create a new migration
alembic revision --autogenerate -m "Description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

## Production Deployment

### Key Changes for Production

1. **Environment:**
   - Set `ENVIRONMENT=production`
   - Set `DEBUG=False`
   - Change `SECRET_KEY` to a strong random value

2. **Database:**
   - Use managed PostgreSQL (AWS RDS, Azure Database, etc.)
   - Enable SSL connections
   - Set up automated backups

3. **Storage:**
   - Use AWS S3 with proper IAM roles
   - Enable versioning and encryption
   - Set up lifecycle policies

4. **Authentication:**
   - Implement real OTP delivery (Twilio, etc.)
   - Use proper JWT secret management (AWS Secrets Manager, etc.)
   - Enable rate limiting

5. **API:**
   - Enable HTTPS/TLS
   - Set up API Gateway with rate limiting
   - Use proper CORS configuration
   - Enable logging and monitoring

6. **Async Tasks:**
   - Deploy Celery workers with Redis broker
   - Set up background job monitoring

### Docker Deployment

```bash
# Build image
docker build -t claimlens-api .

# Run container
docker run -p 8000:8000 \
  -e DATABASE_URL=postgresql://... \
  -e S3_ACCESS_KEY=... \
  claimlens-api
```

## Monitoring & Logging

- Use structured logging (recommended: Python logging with JSON output)
- Monitor API with tools like Prometheus/Grafana
- Track database performance
- Set up alerts for errors

## Security Considerations

1. **JWT Secret:** Use strong, randomly generated secret
2. **Database:** Use SSL connections, limit access with security groups
3. **S3:** Use IAM roles with minimal permissions
4. **CORS:** Restrict origins in production
5. **Rate Limiting:** Implement rate limiting on sensitive endpoints
6. **Input Validation:** All inputs validated with Pydantic
7. **SQL Injection:** Protected by SQLAlchemy ORM

## Optional: Celery Setup

For async task processing (AI report generation, etc.):

1. Install: `pip install celery`
2. Configure Redis broker
3. Create Celery tasks in `app/celery_tasks/`
4. Run worker: `celery -A app.celery_tasks worker -l info`

## Troubleshooting

**PostgreSQL Connection Error:**
```bash
docker-compose up -d postgres
# Wait for health check to pass
alembic upgrade head
```

**S3 Connection Error:**
- Verify AWS credentials
- Check bucket name and region
- Test with: `boto3.client('s3').list_buckets()`

**Port Already in Use:**
```bash
# Change port in docker-compose.yml or run on different port:
uvicorn app.main:app --port 8001 --reload
```

## License

Proprietary - ClaimLens AI

## Support

For issues or questions, contact the development team.
