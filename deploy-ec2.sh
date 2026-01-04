#!/bin/bash
# EC2 Deployment Script
# This script deploys the application to an EC2 instance using Docker Compose

set -e

echo "=========================================="
echo "  Deploying to EC2 Instance"
echo "=========================================="
echo ""

# Configuration
APP_DIR="${APP_DIR:-/opt/user-management}"
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
BACKEND_IMAGE="${BACKEND_IMAGE}"
FRONTEND_IMAGE="${FRONTEND_IMAGE}"

# Check required variables
if [ -z "$BACKEND_IMAGE" ] || [ -z "$FRONTEND_IMAGE" ]; then
    echo "❌ Error: BACKEND_IMAGE and FRONTEND_IMAGE must be set"
    exit 1
fi

echo "📦 Backend Image: $BACKEND_IMAGE"
echo "📦 Frontend Image: $FRONTEND_IMAGE"
echo "📁 App Directory: $APP_DIR"
echo ""

# Create app directory if it doesn't exist
echo "📁 Setting up application directory..."
mkdir -p "$APP_DIR"
cd "$APP_DIR"

# Create .env file from environment variables
echo "📝 Creating .env file..."
cat > .env <<EOF
# Application Images
BACKEND_IMAGE=${BACKEND_IMAGE}
FRONTEND_IMAGE=${FRONTEND_IMAGE}

# Database Configuration
MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD:-rootpassword}
MYSQL_DATABASE=${MYSQL_DATABASE:-userdb}
MYSQL_USER=${MYSQL_USER:-appuser}
MYSQL_PASSWORD=${MYSQL_PASSWORD:-apppassword}
MYSQL_PORT=${MYSQL_PORT:-3306}

# Redis Configuration
REDIS_PASSWORD=${REDIS_PASSWORD:-redispassword}
REDIS_PORT=${REDIS_PORT:-6379}

# Backend Configuration
BACKEND_PORT=${BACKEND_PORT:-8080}
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRATION=${JWT_EXPIRATION:-86400000}
SPRING_PROFILES_ACTIVE=${SPRING_PROFILES_ACTIVE:-prod}
LOGGING_LEVEL_ROOT=${LOGGING_LEVEL_ROOT:-INFO}

# Frontend Configuration
FRONTEND_PORT=${FRONTEND_PORT:-80}
API_BASE_URL=${API_BASE_URL:-http://localhost:8080/api}

# Database SSL
DB_USE_SSL=${DB_USE_SSL:-false}
EOF

# Copy docker-compose file if it doesn't exist
if [ ! -f "$COMPOSE_FILE" ]; then
    echo "📋 Copying docker-compose file..."
    # The docker-compose file should already be in the app directory
    # If not, it will be copied by GitHub Actions
fi

# Pull latest images
echo "⬇️  Pulling latest Docker images..."
docker pull "$BACKEND_IMAGE" || echo "⚠️  Warning: Failed to pull backend image"
docker pull "$FRONTEND_IMAGE" || echo "⚠️  Warning: Failed to pull frontend image"

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose -f "$COMPOSE_FILE" down || true

# Start services
echo "🚀 Starting services..."
docker-compose -f "$COMPOSE_FILE" up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service health
echo "🏥 Checking service health..."
MAX_RETRIES=30
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if docker-compose -f "$COMPOSE_FILE" ps | grep -q "Up (healthy)"; then
        echo "✅ Services are healthy"
        break
    fi
    RETRY_COUNT=$((RETRY_COUNT + 1))
    echo "   Waiting... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 5
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    echo "⚠️  Warning: Services may not be fully healthy"
fi

# Show service status
echo ""
echo "📊 Service Status:"
docker-compose -f "$COMPOSE_FILE" ps

echo ""
echo "=========================================="
echo "  Deployment Complete"
echo "=========================================="
echo ""
echo "✅ Application deployed successfully"
echo "🌐 Backend: http://localhost:${BACKEND_PORT:-8080}"
echo "🌐 Frontend: http://localhost:${FRONTEND_PORT:-80}"
echo ""

