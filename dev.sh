#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> Building libs..."
cd "$ROOT_DIR/libs"
npm run build

echo "==> Starting services in dev mode..."
cd "$ROOT_DIR/apps/user-service"    && npm run dev &
cd "$ROOT_DIR/apps/product-service" && npm run dev &
cd "$ROOT_DIR/apps/cart-service"    && npm run dev &
cd "$ROOT_DIR/apps/api-gateway"     && npm run dev &

echo "==> All services started. Press Ctrl+C to stop."
wait
