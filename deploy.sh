#!/bin/bash

echo "🚀 Starting application deployment..."

# Step 0: Git pull latest changes
echo "📥 Pulling latest changes from git..."
git pull
if [ $? -ne 0 ]; then
    echo "❌ Git pull failed!"
    exit 1
fi

# Step 1: Install dependencies
echo "📦 Installing dependencies..."
npm i
if [ $? -ne 0 ]; then
    echo "❌ npm install failed!"
    exit 1
fi

# Step 2: Build the application with Turbopack for speed
echo "🔨 Building application with Turbopack..."
NODE_OPTIONS="--max-old-space-size=4096" npm run build -- --turbo
if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

# Step 3: Deploy database
echo "🗄️ Deploying database changes..."
./deploy-db.sh
if [ $? -ne 0 ]; then
    echo "❌ Database deployment failed!"
    exit 1
fi

# Step 4: Reload PM2 processes
echo "🔄 Reloading PM2 processes..."
pm2 reload all
if [ $? -ne 0 ]; then
    echo "❌ PM2 reload failed!"
    exit 1
fi

echo "✅ Deployment completed successfully!"
echo "🎉 Application is now live with the latest changes!"