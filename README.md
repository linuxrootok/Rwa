# User Management System

![CI/CD Pipeline](https://github.com/linuxrootok/Rwa/workflows/CI/CD%20Pipeline/badge.svg)
![Build Status](https://github.com/linuxrootok/Rwa/actions/workflows/build.yml/badge.svg)

A full-stack web application with Spring Boot backend, React frontend, MySQL database, and Redis caching.

> **Note**: Replace `linuxrootok` and `Rwa` in badge URLs with your actual GitHub username and repository name.

## Architecture

- **Backend**: Java JDK 8, Spring Boot 2.7.x, Tomcat (embedded)
- **Frontend**: React 18.x, Vite
- **Database**: MySQL 5.7
- **Cache**: Redis 7.2+
- **CI/CD**: GitHub Actions

## Prerequisites

- Java JDK 8
- Node.js 18+
- Maven 3.6+
- Docker & Docker Compose (for database and Redis)
- MySQL 5.7 (or use Docker)
- Redis 7.2+ (or use Docker)

## Quick Start

### 1. Start Database and Redis

```bash
cd database
docker-compose up -d
```

This will start:
- MySQL on port 3306
- Redis on port 6379

### 2. Initialize Database

```bash
mysql -h localhost -P 3306 -u root -prootpassword < database/db-init.sql
```

Or if using Docker:

```bash
docker exec -i user-management-mysql mysql -uroot -prootpassword < database/db-init.sql
```

### 3. Start Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend will run on http://localhost:8080

### 4. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on http://localhost:3000

## API Endpoints

- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

## Testing

### Backend Tests
```bash
cd backend
mvn test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Docker Deployment

### Build Backend
```bash
cd backend
docker build -t user-management-backend .
docker run -p 8080:8080 user-management-backend
```

### Build Frontend
```bash
cd frontend
docker build -t user-management-frontend .
docker run -p 80:80 user-management-frontend
```

## CI/CD

This project uses GitHub Actions for continuous integration and deployment. The CI/CD pipeline is production-ready with comprehensive testing, security scanning, and multi-environment deployment support.

### Pipeline Overview

![CI/CD Pipeline](https://github.com/linuxrootok/Rwa/workflows/CI/CD%20Pipeline/badge.svg)

The pipeline includes:

#### Build & Test
- âœ?**Backend Build**: Maven build with dependency caching
- âœ?**Backend Tests**: Unit and integration tests with MySQL & Redis
- âœ?**Frontend Build**: npm build with node_modules caching
- âœ?**Frontend Tests**: Jest tests with coverage reports
- âœ?**Integration Tests**: Real database integration tests
- âœ?**E2E Tests**: End-to-end tests with Docker Compose

#### Security Scanning
- âœ?**Dependency Scanning**: OWASP Dependency-Check (backend), npm audit (frontend)
- âœ?**Docker Scanning**: Trivy vulnerability scanning
- âœ?**Secrets Audit**: Gitleaks secrets detection

#### Deployment
- âœ?**Development**: Automatic deployment to dev environment
- âœ?**Production**: Manual approval required, with rollback support
- âœ?**Version Tagging**: Automatic version tags and GitHub releases

### Workflow Triggers

- **Push** to `main` or `develop` branches
- **Pull Requests** to `main` branch
- **Manual trigger** via GitHub Actions UI

### Key Features

- ðŸš€ **Fast Builds**: Optimized caching reduces build time by 50-65%
- ðŸ”’ **Security First**: Comprehensive security scanning on every build
- ðŸŒ **Multi-Environment**: Separate dev and prod environments with approval gates
- ðŸ“Š **Rich Reports**: GitHub Summary with job status and artifacts
- ðŸ”” **Smart Notifications**: Automatic failure notifications with @ mentions
- ðŸ·ï¸?**Version Management**: Automatic tagging and release creation

### Quick Links

- [Workflow File](.github/workflows/build.yml)
- [Environment Configuration](ENVIRONMENT_CONFIGURATION.md)
- [Security Scanning Guide](SECURITY_SCANNING_GUIDE.md)
- [Notification Setup](NOTIFICATION_SETUP.md)
- [Troubleshooting Guide](TROUBLESHOOTING.md)

### Local CI/CD Testing

You can test the CI/CD pipeline locally using [act](https://github.com/nektos/act):

```bash
# Install act
brew install act  # macOS
# or download from https://github.com/nektos/act/releases

# Run workflow locally
act push -W .github/workflows/build.yml

# Run specific job
act -j backend-build -W .github/workflows/build.yml
```

### CI/CD Documentation

For detailed information, see:
- [Environment Configuration Guide](ENVIRONMENT_CONFIGURATION.md) - Multi-environment setup
- [Security Scanning Guide](SECURITY_SCANNING_GUIDE.md) - Security scanning tools
- [Notification Setup](NOTIFICATION_SETUP.md) - Notification configuration
- [Troubleshooting Guide](TROUBLESHOOTING.md) - Common issues and solutions
- [CI/CD Best Practices](CICD_BEST_PRACTICES.md) - Best practices and recommendations

## Configuration

### Backend Configuration

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/userdb
spring.datasource.username=root
spring.datasource.password=rootpassword
spring.redis.host=localhost
spring.redis.port=6379
```

### Frontend Configuration

Edit `frontend/src/services/api.js` to change API base URL.

## Project Structure

```
user-management-system/
â”œâ”€â”€ backend/          # Spring Boot application
â”œâ”€â”€ frontend/         # React application
â”œâ”€â”€ database/         # Database scripts and Docker Compose
â””â”€â”€ .github/          # GitHub Actions workflows
```

## License

MIT


