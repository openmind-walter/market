#!/bin/sh
set -e

# Load environment variables from .env file if available
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

echo "Starting build process..."
echo "NODE_ENV is set to: $NODE_ENV"

# Run the NestJS build
nest build

# Conditionally run Sentry sourcemaps for dev branch only
if [ "$NODE_ENV" = "dev" ]; then
  echo "Running Sentry sourcemaps for dev environment..."
  npm run sentry:sourcemaps
else
  echo "Skipping Sentry sourcemaps for non-dev environment."
fi

echo "Build process finished."
