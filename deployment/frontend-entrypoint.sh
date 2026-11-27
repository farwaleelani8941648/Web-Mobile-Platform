#!/bin/sh
set -e

# Build Vite app
echo "Building frontend..."
export VITE_API_URL=${VITE_API_URL:-}
npm run build

# Copy to nginx html directory
echo "Copying files to nginx..."
mkdir -p /usr/share/nginx/html
cp -r dist/* /usr/share/nginx/html/

# Start nginx
echo "Starting nginx..."
exec nginx -g "daemon off;"

