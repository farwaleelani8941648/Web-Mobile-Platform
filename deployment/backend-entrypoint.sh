#!/bin/sh
set -e

echo "Waiting for database to be ready..."
until nc -z db 5432; do
  echo "Database is unavailable - sleeping"
  sleep 1
done

echo "Database is ready!"

# Run Prisma migrations (if any pending)
echo "Running Prisma migrations..."
npx prisma migrate deploy || echo "No migrations to run or migration failed"

# Run Prisma seed
echo "Running Prisma seed..."
npx prisma db seed || echo "Seed completed or already seeded"

# Start the server
echo "Starting backend server..."
exec node dist/index.js

