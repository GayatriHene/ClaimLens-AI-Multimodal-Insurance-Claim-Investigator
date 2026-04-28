# PostgreSQL Database Setup Guide

## ✅ Configuration Applied

Your PostgreSQL database has been configured in the ClaimLens-AI backend. Here's what was set up:

### Database Connection Details
- **Host**: localhost
- **Port**: 5432
- **Database**: ClaimLens-AI
- **User**: postgres
- **Password**: Raje@5055

### Configuration Files Updated
- ✅ `.env` file updated with PostgreSQL connection string

## Running the Backend

### Prerequisites
1. PostgreSQL server running on localhost:5432
2. Database `ClaimLens-AI` exists (or will be created by migrations)
3. Python 3.10+ installed
4. Dependencies installed: `pip install -r requirements.txt`

### Steps to Start Backend

#### 1. Test Database Connection
```bash
cd claim-lens-ai-backend
python test_db_connection.py
```

Expected output:
```
Testing connection to: postgresql+asyncpg://postgres:Raje@5055@localhost:5432/ClaimLens-AI
✅ Connection successful!
PostgreSQL Version: PostgreSQL 12.x (or your version)

Database Information:
  Database: ClaimLens-AI
  User: postgres
  Current Time: ...
```

#### 2. Create/Update Database Schema (Run Migrations)
```bash
cd claim-lens-ai-backend

# Using Alembic (recommended for production)
alembic upgrade head

# Or run existing migration
alembic upgrade 001_initial_migration.py
```

#### 3. Start the Backend Server
```bash
# Option 1: Using Python directly
python run_server.py

# Option 2: Using Uvicorn
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Option 3: Using PowerShell script (Windows)
.\start_backend.ps1

# Option 4: Using Batch script (Windows)
.\start_backend.bat
```

Backend will be available at: `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

## ✅ Features Enabled

With PostgreSQL configured, your backend now has:

1. **Real-time Data Storage**
   - All claims data stored persistently
   - User authentication and session management
   - Investigation records and evidence tracking

2. **Data Relationships**
   - Customer profiles linked to claims
   - Investigator assignments
   - Case file management
   - Evidence storage with metadata

3. **ACID Compliance**
   - Data consistency guarantees
   - Transaction support
   - Data integrity checks

4. **Performance**
   - Async database connections via asyncpg
   - Connection pooling
   - Query optimization

## 🔧 Troubleshooting

### Connection Refused
If you get `Connection refused` error:
```
1. Check PostgreSQL is running
2. Verify port 5432 is correct
3. Check credentials: postgres / Raje@5055
4. Ensure database "ClaimLens-AI" exists
```

### Authentication Failed
If you get authentication error:
```
1. Verify password is exactly: Raje@5055
2. Check PostgreSQL user "postgres" exists
3. Reset user password in PostgreSQL if needed
```

### Database Does Not Exist
If migrations fail because database doesn't exist:
```sql
-- Connect as postgres user and run:
CREATE DATABASE "ClaimLens-AI" OWNER postgres;
```

## 📝 Database Information

### Connection String Components
```
postgresql+asyncpg://user:password@host:port/database

- Protocol: postgresql (async via asyncpg)
- User: postgres
- Password: Raje@5055
- Host: localhost
- Port: 5432
- Database: ClaimLens-AI
```

### Models Available

Your backend includes these data models:
- Users (Customers, Investigators, Admins)
- Claims & Claims Status
- Investigations
- Case Files
- Evidence
- Assignments
- Audit Logs

### Environment Variables
Check `.env` file for all configurable settings:
```
DATABASE_URL=postgresql+asyncpg://postgres:Raje@5055@localhost:5432/ClaimLens-AI
DATABASE_ECHO=True  # Shows SQL queries in logs
```

## ✅ Backend Features Now Active

1. **User Management**
   - Customer registration & login
   - Investigator registration & login
   - Role-based access control

2. **Claims Processing**
   - Create and track claims
   - Claim status updates
   - Evidence upload and storage

3. **Real-time Data**
   - Persistent storage in PostgreSQL
   - Data fetched from database on each request
   - Support for concurrent users

4. **API Endpoints**
   All endpoints now connect to PostgreSQL:
   - `/api/auth/*` - Authentication
   - `/api/claims/*` - Claims management
   - `/api/investigations/*` - Investigation tracking
   - `/api/users/*` - User management

## 🚀 Next Steps

1. ✅ Start PostgreSQL server
2. ✅ Test connection: `python test_db_connection.py`
3. ✅ Run migrations: `alembic upgrade head`
4. ✅ Start backend: `python run_server.py`
5. Start frontend from `claim-lens-ai-frontend`
6. Access at `http://localhost:3000`

## 📚 Documentation Files

Refer to these files for more details:
- `README.md` - Backend overview
- `API_DOCUMENTATION.md` - API endpoints
- `TESTING_GUIDE.md` - Testing the backend
- `.env` - Environment configuration

---

**Status**: ✅ PostgreSQL Configured and Ready to Use

Your backend is now configured to store and retrieve real-time data from PostgreSQL!
