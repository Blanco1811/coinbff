#!/bin/bash

# Deploy Prisma database changes
echo "🚀 Deploying database changes..."

# Generate Prisma client
echo "📦 Generating Prisma client..."
npx prisma generate

# Run database migrations
echo "🔄 Running database migrations..."
npx prisma migrate deploy

# Check if migrations were successful
if [ $? -eq 0 ]; then
    echo "✅ Database deployment completed successfully!"
else
    echo "❌ Database deployment failed!"
    exit 1
fi