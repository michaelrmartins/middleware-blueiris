# Blue Iris Middleware - Deployment Guide

## Overview

This is a complete production-ready deployment guide for the Blue Iris Middleware API v2.0.

## What's Included

### Architecture Components

1. **Node.js API Server** (Port 3000)
   - MVC architecture
   - Swagger API documentation
   - Health monitoring
   - Auto-reconnection

2. **Redis Cache** (Port 6379)
   - 3-minute TTL
   - 256MB memory limit
   - AOF persistence
   - LRU eviction policy

3. **Nginx Reverse Proxy** (Port 80)
   - Rate limiting (10 req/s, burst 20)
   - Gzip compression
   - Security headers
   - Static asset caching

### Project Structure

```
middleware-blueiris/
├── src/                          # Application source code
│   ├── config/
│   │   ├── env.js                # Environment configuration
│   │   └── redis.js              # Redis client setup
│   ├── controllers/
│   │   └── blueIrisController.js # Request handlers
│   ├── services/
│   │   ├── blueIrisClient.js     # Blue Iris API client
│   │   ├── blueIrisService.js    # Business logic with caching
│   │   └── cacheService.js       # Redis cache wrapper
│   ├── routes/
│   │   └── blueIrisRoutes.js     # Route definitions with Swagger docs
│   ├── middleware/
│   │   └── validateCredentials.js # Validation middleware
│   ├── swagger/
│   │   └── swagger.js            # Swagger/OpenAPI configuration
│   └── app.js                    # Express application
├── nginx/
│   └── nginx.conf                # Nginx reverse proxy config
├── example/
│   └── blueiris.py               # Python reference implementation
├── Dockerfile                    # Multi-stage Docker build
├── docker-compose.yml            # Orchestration (Node.js, Redis, Nginx)
├── .env.example                  # Environment template
├── .env.production               # Production environment
├── verify-setup.sh               # Setup verification script
├── package.json                  # Dependencies and scripts
└── README.md                     # Complete documentation
```

## Quick Start

### Method 1: Docker (Recommended)

```bash
# 1. Start all services
docker-compose up -d

# 2. Verify services are running
docker-compose ps

# 3. Check logs
docker-compose logs -f blueiris-api

# 4. Access the API
# - API: http://localhost
# - Swagger: http://localhost/api-docs
# - Health: http://localhost/api/health
```

### Method 2: Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start Redis
docker run -d -p 6379:6379 redis:7-alpine

# 3. Configure environment
cp .env.example .env
# Edit .env: REDIS_HOST=localhost

# 4. Start application
npm start

# 5. Access the API
# - API: http://localhost:3000
# - Swagger: http://localhost:3000/api-docs
```

## Environment Configuration

### Development (.env)
```env
NODE_ENV=development
PORT=3000
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_CACHE_TTL=180
BLUEIRIS_DEFAULT_PORT=5082
```

### Production (.env or docker-compose.yml environment)
```env
NODE_ENV=production
PORT=3000
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_CACHE_TTL=180
BLUEIRIS_DEFAULT_PORT=5082
```

## API Endpoints

### Core Endpoints

| Endpoint | Method | Description | Cached |
|----------|--------|-------------|--------|
| `/` | GET | API information | No |
| `/api-docs` | GET | Swagger documentation | Static assets |
| `/api/health` | GET | Health check | No |
| `/api/cameras` | POST | Get all cameras | Yes (3 min) |
| `/api/status` | POST | Get system status | Yes (3 min) |
| `/api/config` | POST | Get configuration | Yes (3 min) |
| `/api/camera/:name` | POST | Get camera details | Yes (3 min) |
| `/api/trigger/:name` | POST | Trigger recording | No |
| `/api/cache/clear` | POST | Clear cache | No |

### Request Format

All POST endpoints require:

```json
{
  "serverIp": "192.168.1.100",
  "username": "admin",
  "password": "password123",
  "port": 5082
}
```

## Docker Commands

### Basic Operations

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart a specific service
docker-compose restart blueiris-api

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f blueiris-api
docker-compose logs -f redis
docker-compose logs -f nginx

# Check service status
docker-compose ps

# Rebuild and start
docker-compose up -d --build
```

### Advanced Operations

```bash
# Remove all data (including Redis cache)
docker-compose down -v

# Scale the API (load balancing)
docker-compose up -d --scale blueiris-api=3

# Execute command in container
docker-compose exec blueiris-api sh

# View Redis data
docker-compose exec redis redis-cli
```

## NPM Scripts

```bash
# Start application
npm start

# Start in development mode
npm run dev

# Docker commands
npm run docker:build    # Build Docker images
npm run docker:up       # Start services
npm run docker:down     # Stop services
npm run docker:logs     # View logs
npm run docker:restart  # Restart API service
```

## Testing

### Test with cURL

```bash
# Get cameras
curl -X POST http://localhost/api/cameras \
  -H "Content-Type: application/json" \
  -d '{
    "serverIp": "192.168.1.100",
    "username": "admin",
    "password": "password"
  }'

# Health check
curl http://localhost/api/health

# Clear cache
curl -X POST http://localhost/api/cache/clear
```

### Test with Postman

1. Create new POST request
2. URL: `http://localhost/api/cameras`
3. Headers: `Content-Type: application/json`
4. Body (raw JSON):
```json
{
  "serverIp": "192.168.1.100",
  "username": "admin",
  "password": "password",
  "port": 5082
}
```

## Monitoring

### Health Checks

```bash
# API health
curl http://localhost/api/health

# Redis health
docker-compose exec redis redis-cli ping

# Nginx health
curl -I http://localhost
```

### Logs

```bash
# All services
docker-compose logs -f

# Last 100 lines
docker-compose logs --tail=100

# Specific service
docker-compose logs -f blueiris-api

# Follow logs from specific time
docker-compose logs --since 30m -f
```

## Performance

### Caching Benefits

- **Cache Hit**: ~5ms response time
- **Cache Miss**: ~200-500ms (depends on Blue Iris)
- **Cache Reduction**: Up to 95% fewer requests to Blue Iris

### Rate Limiting

- **Nginx**: 10 requests/second (burst 20)
- **Status Code**: 429 Too Many Requests

## Security

### Best Practices

1. **Use HTTPS in production**
   - Configure SSL/TLS in Nginx
   - Update Nginx config with SSL certificates

2. **Secure Redis**
   - Add password authentication
   - Update `.env`: `REDIS_PASSWORD=yourpassword`

3. **Environment Variables**
   - Never commit `.env` to version control
   - Use secrets management in production

4. **Network Security**
   - Run behind firewall
   - Restrict access to trusted IPs
   - Use VPN for remote access

## Troubleshooting

### Redis Connection Failed

**Problem**: Application can't connect to Redis

**Solution**:
```bash
# Check if Redis is running
docker-compose ps redis

# Restart Redis
docker-compose restart redis

# Check Redis logs
docker-compose logs redis
```

### API Not Responding

**Problem**: API endpoints return errors

**Solution**:
```bash
# Check API logs
docker-compose logs blueiris-api

# Restart API
docker-compose restart blueiris-api

# Check health
curl http://localhost/api/health
```

### Nginx 502 Bad Gateway

**Problem**: Nginx can't reach the API

**Solution**:
```bash
# Ensure API is running
docker-compose ps blueiris-api

# Check API health
docker-compose exec blueiris-api wget -O- http://localhost:3000/api/health

# Restart all services
docker-compose restart
```

### Port Already in Use

**Problem**: Port 80, 3000, or 6379 already in use

**Solution**: Edit `docker-compose.yml`:
```yaml
ports:
  - "8080:80"    # Use 8080 instead of 80
  - "3001:3000"  # Use 3001 instead of 3000
  - "6380:6379"  # Use 6380 instead of 6379
```

## Production Deployment

### Prerequisites

1. Docker and Docker Compose installed
2. Firewall configured
3. SSL certificates (for HTTPS)
4. Monitoring system (optional)

### Deployment Steps

1. **Clone repository**
```bash
git clone <repository>
cd middleware-blueiris
```

2. **Configure environment**
```bash
cp .env.production .env
# Edit .env with production settings
```

3. **Configure SSL (optional)**
```bash
# Update nginx/nginx.conf with SSL configuration
# Add SSL certificates to nginx/certs/
```

4. **Start services**
```bash
docker-compose up -d
```

5. **Verify deployment**
```bash
docker-compose ps
curl http://localhost/api/health
```

6. **Set up monitoring**
```bash
# Configure log aggregation
# Set up health check monitoring
# Configure alerts
```

## Backup and Recovery

### Backup Redis Data

```bash
# Create backup
docker-compose exec redis redis-cli BGSAVE

# Copy backup file
docker cp blueiris-redis:/data/dump.rdb ./backup-$(date +%Y%m%d).rdb
```

### Restore Redis Data

```bash
# Stop Redis
docker-compose stop redis

# Restore backup
docker cp backup-20240101.rdb blueiris-redis:/data/dump.rdb

# Start Redis
docker-compose start redis
```

## Updates and Maintenance

### Update Application

```bash
# Pull latest changes
git pull

# Rebuild and restart
docker-compose up -d --build
```

### Clear Cache

```bash
# Via API
curl -X POST http://localhost/api/cache/clear

# Via Redis CLI
docker-compose exec redis redis-cli FLUSHALL
```

### Database Maintenance

```bash
# View Redis info
docker-compose exec redis redis-cli INFO

# View cache keys
docker-compose exec redis redis-cli KEYS "*"

# Clear all cache
docker-compose exec redis redis-cli FLUSHALL
```

## Support

For issues or questions:

1. Check logs: `docker-compose logs -f`
2. Verify health: `curl http://localhost/api/health`
3. Review README.md for detailed documentation
4. Check Swagger docs: `http://localhost/api-docs`

## Version

**v2.0.0** - Production-ready release with MVC architecture, Redis caching, Swagger documentation, and Docker support.
