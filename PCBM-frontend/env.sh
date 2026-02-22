#!/bin/sh
# Environment variable injection script for runtime configuration

# This script replaces environment variable placeholders in JS files
# with actual values from container environment variables

# List of environment variables to inject
ENV_VARS="VITE_API_BASE_URL"

# Find all JS files in the build directory
for file in /usr/share/nginx/html/assets/*.js; do
    if [ -f "$file" ]; then
        # Replace each environment variable placeholder
        for var in $ENV_VARS; do
            # Get the actual value
            value=$(eval echo \$$var)
            
            # Skip if value is empty
            if [ -n "$value" ]; then
                # Replace placeholder with actual value
                sed -i "s|__${var}__|${value}|g" "$file"
            fi
        done
    fi
done

echo "Environment variables injected successfully"
