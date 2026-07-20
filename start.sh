#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> Building libs..."
cd "$ROOT_DIR/libs"
npm run build

echo "==> Building services..."
for service in api-gateway user-service product-service cart-service; do
  echo "    Building $service..."
  cd "$ROOT_DIR/apps/$service"
  npm run build
done

echo "==> Starting services..."
cd "$ROOT_DIR/apps/user-service"   && npm start &
cd "$ROOT_DIR/apps/product-service" && npm start &
cd "$ROOT_DIR/apps/cart-service"   && npm start &
cd "$ROOT_DIR/apps/api-gateway"    && npm start &

echo "==> All services started. Press Ctrl+C to stop."
wait
