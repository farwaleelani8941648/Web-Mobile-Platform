# WebMobile Application - Deployment Guide

This guide will help you deploy and run the WebMobile application using Docker Compose. The application uses HTTPS for secure connections and includes a web interface, API, and database.

## What You Need

- Docker and Docker Compose installed on your server
- SSL certificates for HTTPS (Let's Encrypt certificates or your own)
- Access to the Docker images (provided by our development team)

## Quick Setup

### 1. Configure Environment Variables

Copy the example configuration file:
```bash
cp env.example .env
```

Edit the `.env` file with your settings:
- **APP_BASE_URL**: Your domain URL (e.g., `https://yourdomain.com`)
- **BETTER_AUTH_SECRET**: A secure random string (generate with: `openssl rand -base64 32`)
- **BACKEND_IMAGE**: Docker image path for the backend (provided by our team)
- **FRONTEND_IMAGE**: Docker image path for the frontend (provided by our team)
- **SSL_CERT_PATH**: Path to your SSL certificate file
- **SSL_KEY_PATH**: Path to your SSL private key file
- **Database credentials**: Set secure passwords for `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB`

### 2. SSL Certificates

Place your SSL certificate files on the server. Update the paths in `.env`:
- `SSL_CERT_PATH` - Path to your certificate file (e.g., `/etc/letsencrypt/live/yourdomain.com/fullchain.pem`)
- `SSL_KEY_PATH` - Path to your private key file (e.g., `/etc/letsencrypt/live/yourdomain.com/privkey.pem`)

**For testing on localhost**, you can create a self-signed certificate:
```bash
mkdir -p ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ssl/key.pem -out ssl/cert.pem \
  -subj "/CN=localhost"
```

### 3. Authenticate with Docker Registry


```bash
docker login registry.gitlab.com -u <username> -p <token>
```

Dev team will grant acces to the registry for your account

## Starting the Application

### First Time Setup

1. **Build the reverse proxy:**
   ```bash
   docker compose build nginx
   ```

2. **Start all services:**
   ```bash
   docker compose up -d
   ```

3. **Check that everything is running:**
   ```bash
   docker compose ps
   ```

4. **View application logs:**
   ```bash
   docker compose logs -f
   ```

### Accessing the Application

Once started, access the application at:
- **Web Interface**: `https://yourdomain.com` (or `https://localhost` for testing)
- **Health Check**: `https://yourdomain.com/health`

## First Start - Database Initialization

On the first start, the application will automatically:
- Create the database structure
- Load initial data

If you encounter issues on the first start, you may need to reset the database:

```bash
# Stop the application
docker compose down

# Remove the database (WARNING: This deletes all data)
docker volume rm webmobile_deploy_postgres_data

# Start again (will recreate database and load initial data)
docker compose up -d
```

Alternatively, if you need to manually initialize the database:

```bash
# Force database schema update
docker compose exec backend npx prisma db push --force-reset

# Restart the backend to load initial data
docker compose restart backend
```

**Warning**: The `--force-reset` option will delete all existing data. Only use this on a fresh installation.

## Managing the Application

### Stop the Application
```bash
docker compose down
```

### Start the Application
```bash
docker compose up -d
```

### Restart the Application
```bash
docker compose restart
```

### View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f nginx
```

### Check Service Status
```bash
docker compose ps
```

## Troubleshooting

### Services Not Starting

Check the logs to see what's wrong:
```bash
docker compose logs
```

Common issues:
- **SSL certificate errors**: Verify the certificate paths in `.env` are correct and files exist
- **Database connection errors**: Check that the database service is running: `docker compose ps db`
- **Port conflicts**: Ensure ports 80 and 443 are not in use by other services

### Application Not Accessible

1. Check all services are running: `docker compose ps`
2. Verify SSL certificates are correctly configured
3. Check firewall settings allow traffic on ports 80 and 443
4. Test the health endpoint: `curl https://yourdomain.com/health`

### Database Issues

If the database needs to be reset (development/testing only):
```bash
docker compose down
docker volume rm webmobile_deploy_postgres_data
docker compose up -d
```

## Updating the Application

To update to a new version:

1. **Pull the latest images:**
   ```bash
   docker compose pull
   ```

2. **Restart the services:**
   ```bash
   docker compose up -d
   ```

If you need to update the image tags, edit the `BACKEND_IMAGE` and `FRONTEND_IMAGE` values in your `.env` file, then run the commands above.

## Support

For technical support or questions, contact our development team.
