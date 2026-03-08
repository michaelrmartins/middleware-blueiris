# Blue Iris Middleware API v2.0

A production-ready RESTful API middleware for Blue Iris surveillance software with MVC architecture, Redis caching, Swagger documentation, and Docker deployment support.

## Features

- **MVC Architecture**: Clean separation of concerns with controllers, services, and routes
- **Redis Caching**: 3-minute cache TTL for improved performance
- **Swagger API Documentation**: Interactive API docs at `/api-docs`
- **Docker Support**: Complete containerization with Docker Compose
- **Nginx Reverse Proxy**: Production-ready reverse proxy with rate limiting
- **Health Checks**: Built-in health monitoring endpoints
- **Auto-Reconnection**: Automatic session management and re-authentication
- **Error Handling**: Comprehensive error handling and validation

## Architecture

```
├── src/
│   ├── config/           # Configuration files (env, redis)
│   ├── controllers/      # Request handlers
│   ├── services/         # Business logic (Blue Iris client, cache)
│   ├── routes/           # Route definitions
│   ├── middleware/       # Custom middleware
│   ├── swagger/          # Swagger/OpenAPI configuration
│   └── app.js            # Express application setup
├── nginx/
│   └── nginx.conf        # Nginx reverse proxy configuration
├── Dockerfile            # Multi-stage Docker build
├── docker-compose.yml    # Docker services orchestration
└── app.js                # Application entry point
```

## Quick Start

### Option 1: Docker Deployment (Recommended)

1. **Clone the repository**
```bash
git clone <repository-url>
cd middleware-blueiris
```

2. **Start all services** (Node.js + Redis + Nginx)
```bash
docker-compose up -d
```

3. **Access the API**
- API: `http://localhost`
- Swagger Docs: `http://localhost/api-docs`
- Direct API (without Nginx): `http://localhost:3000`

4. **View logs**
```bash
docker-compose logs -f
```

5. **Stop services**
```bash
docker-compose down
```

### Option 2: Local Development

1. **Install dependencies**
```bash
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start Redis** (required for caching)
```bash
docker run -d -p 6379:6379 redis:7-alpine
# Or install Redis locally
```

4. **Start the application**
```bash
npm start
```

5. **Access the API**
- API: `http://localhost:3000`
- Swagger Docs: `http://localhost:3000/api-docs`

## Environment Variables

Create a `.env` file in the root directory:

```env
# Application Configuration
NODE_ENV=production
PORT=3000

# Redis Configuration
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_CACHE_TTL=180

# Default Blue Iris Configuration (optional)
BLUEIRIS_DEFAULT_PORT=5082
```

## API Endpoints

### Documentation
- `GET /` - API information
- `GET /api-docs` - Interactive Swagger documentation
- `GET /api/health` - Health check endpoint

### Cameras
- `POST /api/cameras` - Get all cameras
- `POST /api/camera/:name` - Get specific camera details

### System
- `POST /api/status` - Get Blue Iris system status
- `POST /api/config` - Get Blue Iris configuration

### Actions
- `POST /api/trigger/:name` - Trigger manual recording

### Cache
- `POST /api/cache/clear` - Clear all cached data

## Usage Examples

### Get All Cameras

```bash
curl -X POST http://localhost/api/cameras \
  -H "Content-Type: application/json" \
  -d '{
    "serverIp": "192.168.1.100",
    "username": "admin",
    "password": "yourpassword",
    "port": 5082
  }'
```

**Response:**
```json
{
  "success": true,
  "server": "192.168.1.100",
  "cached": false,
  "data": {
    "result": "success",
    "data": [...]
  }
}
```

### Get System Status

```bash
curl -X POST http://localhost/api/status \
  -H "Content-Type: application/json" \
  -d '{
    "serverIp": "192.168.1.100",
    "username": "admin",
    "password": "yourpassword"
  }'
```

### Trigger Camera Recording

```bash
curl -X POST http://localhost/api/trigger/frontdoor \
  -H "Content-Type: application/json" \
  -d '{
    "serverIp": "192.168.1.100",
    "username": "admin",
    "password": "yourpassword"
  }'
```

### Health Check

```bash
curl http://localhost/api/health
```

### Clear Cache

```bash
curl -X POST http://localhost/api/cache/clear
```

## Request Parameters

### Required Parameters (all endpoints except health)

| Parameter | Type | Description |
|-----------|------|-------------|
| `serverIp` | string | Blue Iris server IP address |
| `username` | string | Blue Iris username |
| `password` | string | Blue Iris password |

### Optional Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `port` | integer | 5082 | Blue Iris web server port |

## Response Format

### Success Response
```json
{
  "success": true,
  "server": "192.168.1.100",
  "cached": false,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

## Caching

The API uses Redis for caching with a **3-minute TTL** (configurable via `REDIS_CACHE_TTL` environment variable).

- Cached responses include `"cached": true` in the response
- Fresh responses include `"cached": false`
- Actions (like triggers) are **never cached**
- Cache can be manually cleared via `/api/cache/clear`

## Docker Services

The `docker-compose.yml` includes three services:

1. **redis** - Redis cache server
   - Port: 6379
   - Memory limit: 256MB
   - Persistence: Enabled with AOF

2. **blueiris-api** - Node.js application
   - Port: 3000
   - Health checks enabled
   - Auto-restart on failure

3. **nginx** - Reverse proxy
   - Port: 80
   - Rate limiting: 10 req/s (burst 20)
   - Health checks enabled
   - Static asset caching

## Nginx Features

- **Rate Limiting**: 10 requests/second with burst capacity
- **Security Headers**: X-Frame-Options, X-Content-Type-Options, X-XSS-Protection
- **Gzip Compression**: Enabled for JSON and text responses
- **Health Checks**: Dedicated endpoint monitoring
- **Static Caching**: Caches Swagger UI assets for 1 hour

## Docker Commands

### Build and start services
```bash
docker-compose up -d --build
```

### View logs
```bash
docker-compose logs -f blueiris-api
docker-compose logs -f nginx
docker-compose logs -f redis
```

### Restart a service
```bash
docker-compose restart blueiris-api
```

### Stop all services
```bash
docker-compose down
```

### Remove volumes (clears Redis data)
```bash
docker-compose down -v
```

### Scale the API (if needed)
```bash
docker-compose up -d --scale blueiris-api=3
```

## Development

### Project Structure
```
middleware-blueiris/
├── src/
│   ├── config/
│   │   ├── env.js              # Environment configuration
│   │   └── redis.js            # Redis client setup
│   ├── controllers/
│   │   └── blueIrisController.js  # Request handlers
│   ├── services/
│   │   ├── blueIrisClient.js   # Blue Iris API client
│   │   ├── blueIrisService.js  # Business logic with caching
│   │   └── cacheService.js     # Redis cache wrapper
│   ├── routes/
│   │   └── blueIrisRoutes.js   # Route definitions
│   ├── middleware/
│   │   └── validateCredentials.js  # Validation middleware
│   ├── swagger/
│   │   └── swagger.js          # Swagger/OpenAPI spec
│   └── app.js                  # Express app setup
├── nginx/
│   └── nginx.conf              # Nginx configuration
├── example/
│   └── blueiris.py             # Python reference implementation
├── doc-blueiris/
│   └── BlueIris.pdf            # Blue Iris API documentation
├── .env                        # Environment variables (local)
├── .env.example                # Environment template
├── Dockerfile                  # Docker image definition
├── docker-compose.yml          # Services orchestration
├── package.json                # Node.js dependencies
├── app.js                      # Application entry point
└── README.md                   # This file
```

### Running Without Docker

1. Install Redis locally or use Docker:
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

2. Update `.env` for local development:
```env
NODE_ENV=development
REDIS_HOST=localhost
```

3. Start the application:
```bash
npm start
```

## Troubleshooting

### Redis Connection Issues

If Redis is not available, the application will run without caching:
```
Redis connection failed, running without cache
```

To fix: Ensure Redis is running and accessible at the configured host/port.

### Docker Network Issues

If containers can't communicate:
```bash
docker-compose down
docker network prune
docker-compose up -d
```

### Port Conflicts

If ports are already in use, modify `docker-compose.yml`:
```yaml
ports:
  - "8080:80"    # Use 8080 instead of 80
  - "3001:3000"  # Use 3001 instead of 3000
```

## Testing with Postman

1. Import the API into Postman
2. Set method to `POST`
3. Set URL to endpoint (e.g., `http://localhost/api/cameras`)
4. In **Body** tab:
   - Select **raw**
   - Select **JSON** format
5. Add request body:
```json
{
  "serverIp": "192.168.1.100",
  "username": "admin",
  "password": "yourpassword",
  "port": 5082
}
```
6. Send request

## Performance

- **Caching**: Redis caching reduces Blue Iris server load by up to 95% for repeated requests
- **Cache TTL**: 3 minutes (180 seconds) - configurable
- **Nginx**: Rate limiting prevents API abuse
- **Health Checks**: Automatic service recovery

## Security Considerations

- **Credentials**: Blue Iris credentials are sent in request body (use HTTPS in production)
- **Rate Limiting**: Nginx limits requests to 10/second
- **CORS**: Not enabled by default (add if needed for browser access)
- **Environment Variables**: Never commit `.env` file to version control

## Production Deployment

For production deployment:

1. **Use HTTPS**: Configure SSL/TLS in Nginx
2. **Set Environment**: `NODE_ENV=production`
3. **Secure Redis**: Use Redis password authentication
4. **Update CORS**: Configure allowed origins if needed
5. **Monitor Logs**: Set up log aggregation
6. **Backup**: Regular Redis data backups

## How It Works

1. Client sends request with Blue Iris credentials
2. API checks Redis cache for existing data
3. If cached (< 3 minutes), returns cached response
4. If not cached:
   - Authenticates with Blue Iris (2-step MD5 hash)
   - Executes requested command
   - Caches result in Redis
   - Returns response
5. Nginx proxies and rate-limits all requests

## License

ISC

## Author

Mike

## Version

2.0.0 - Complete rewrite with MVC architecture, Redis caching, Docker support, and Swagger documentation
