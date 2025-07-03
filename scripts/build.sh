#!/bin/bash

# Load environment variables from .env file
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

echo "Starting build process..."
echo "NODE_ENV is set to: $NODE_ENV"

# Run the NestJS build
# nest build
RUN npm run build

# Conditionally run Sentry sourcemaps
if [ "$NODE_ENV" = "development" ]; then
  echo "Running Sentry sourcemaps for development environment..."
  npm run sentry:sourcemaps
else
  echo "Skipping Sentry sourcemaps for non-development environment."
fi

echo "Build process finished."
