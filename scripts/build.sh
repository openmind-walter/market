#!/bin/sh
set -e

# Load environment variables from .env file
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

echo "Starting build process..."

# Determine NODE_ENV for Sentry based on SOURCE_BRANCH_NAME
# This will override any NODE_ENV set by .env or Docker defaults if the branch is not 'dev'
if [ "$SOURCE_BRANCH_NAME" = "dev" ]; then
  export NODE_ENV="development"
  echo "SOURCE_BRANCH_NAME is 'dev', setting NODE_ENV to development."
else
  # For non-dev branches, explicitly set NODE_ENV to a non-development value
  # to ensure Sentry is skipped. 'production' is a common and safe default.
  export NODE_ENV="production"
  echo "SOURCE_BRANCH_NAME is '$SOURCE_BRANCH_NAME', setting NODE_ENV to $NODE_ENV."
fi

echo "Final NODE_ENV for build process: $NODE_ENV"

# Run the NestJS build
nest build

# Conditionally run Sentry sourcemaps
if [ "$NODE_ENV" = "development" ]; then
  echo "Running Sentry sourcemaps for development environment..."
  npm run sentry:sourcemaps
else
  echo "Skipping Sentry sourcemaps for non-development environment."
fi

echo "Build process finished."
