#!/bin/sh
set -e

# Load environment variables from .env file
if [ -z "$SENTRY_ENABLED" ] && [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

echo "Starting build process..."



# Run the NestJS build
pnpm exec nest build

# Conditionally run Sentry sourcemaps
if [ "$SENTRY_ENABLED" = "true" ]; then
  echo "SENTRY_ENABLED is true. Running Sentry sourcemaps..."
  pnpm run sentry:sourcemaps
else
  echo "SENTRY_ENABLED is not 'true'. Skipping Sentry sourcemaps."
fi

echo "Build process finished."
