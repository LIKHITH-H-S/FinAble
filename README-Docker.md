# Docker Setup for FinAble

This guide will help you set up and run the FinAble application using Docker and Docker Compose.

## Prerequisites

- Docker installed on your system
- Docker Compose installed
- MongoDB Atlas cluster (required)

## Quick Start

1. **Set up environment variables:**
   ```bash
   # Copy the example environment file
   cp backend/.env.example backend/.env
   
   # Edit the .env file with your MongoDB Atlas connection string
   # MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/finable?retryWrites=true&w=majority&appName=FinAble
   ```

2. **Build and run the application:**
   ```bash
   # Build and start all services
   npm run docker:dev
   
   # Or step by step:
   npm run docker:build
   npm run docker:up
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Health check: http://localhost:5000/api/health

## Docker Commands

The following npm scripts are available for Docker operations:

- `npm run docker:build` - Build all Docker images
- `npm run docker:up` - Start all services
- `npm run docker:down` - Stop all services
- `npm run docker:dev` - Build and start all services in development mode

## Manual Docker Commands

If you prefer to use Docker Compose directly:

```bash
# Build and start
docker-compose up --build

# Start in detached mode
docker-compose up -d --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f frontend
docker-compose logs -f backend
```

## Architecture

The Docker setup consists of:

- **Frontend**: React app served by Nginx on port 3000
- **Backend**: Node.js/Express API on port 5000
- **Database**: MongoDB Atlas (cloud-hosted)

## Environment Variables

### Backend (.env)
- `MONGODB_URI` - MongoDB Atlas connection string (required)
- `JWT_SECRET` - JWT secret key (optional, will use fallback for development)
- `PORT` - Backend port (default: 5000)
- `FRONTEND_URL` - Frontend URL (default: http://localhost:3000)

## Troubleshooting

### Port Already in Use
If you get a port conflict, stop other services using those ports:
```bash
# Check what's using port 3000
netstat -ano | findstr :3000
# Check what's using port 5000
netstat -ano | findstr :5000

# Kill the process (replace <PID> with actual process ID)
taskkill /PID <PID> /F
```

### MongoDB Connection Issues
1. Verify your MongoDB Atlas connection string
2. Ensure your IP address is whitelisted in MongoDB Atlas
3. Check that your database user has the correct permissions

### Build Issues
1. Clear Docker cache:
   ```bash
   docker system prune -a
   ```
2. Rebuild without cache:
   ```bash
   docker-compose build --no-cache
   ```

## Development vs Production

This Docker setup is optimized for development. For production deployment, consider:

- Using HTTPS certificates
- Implementing proper secrets management
- Adding health checks
- Setting up proper logging and monitoring
- Using a reverse proxy with SSL termination

## File Structure

```
Finable-1/
├── Dockerfile                 # Frontend Dockerfile
├── docker-compose.yml         # Multi-container setup
├── nginx.conf                 # Nginx configuration
├── .dockerignore             # Docker ignore for frontend
├── backend/
│   ├── Dockerfile            # Backend Dockerfile
│   └── .dockerignore         # Docker ignore for backend
└── README-Docker.md          # This file
```
