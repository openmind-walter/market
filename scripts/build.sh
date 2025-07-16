#!/bin/sh
set -e

echo "Starting build process..."

# Run the NestJS build
npx nest build

# Conditionally run Sentry sourcemaps
if [ "$SENTRY_ENABLED" = "true" ]; then
  # The SENTRY_AUTH_TOKEN is expected to be in the environment
  if [ -z "$SENTRY_AUTH_TOKEN" ]; then
    echo "Error: SENTRY_ENABLED is true, but SENTRY_AUTH_TOKEN is not set." >&2
    exit 1
  fi
  echo "SENTRY_ENABLED is true. Running Sentry sourcemaps..."
  npm run sentry:sourcemaps
else
  echo "SENTRY_ENABLED is not 'true'. Skipping Sentry sourcemaps."
fi

echo "Build process finished."
