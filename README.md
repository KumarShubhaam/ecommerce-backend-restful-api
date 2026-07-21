# E-Commerce Backend RESTful API

A production-style **microservices backend** for an e-commerce platform, built with **Node.js**, **Express 5**, **TypeScript 6**, and **MongoDB**. The system is organized as an npm workspaces monorepo with an API gateway, three domain services, and a shared library — demonstrating clean separation of concerns, layered architecture, and industry-standard patterns.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Design Patterns & Engineering Highlights](#design-patterns--engineering-highlights)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Service Breakdown](#service-breakdown)
  - [API Gateway](#api-gateway)
  - [User Service](#user-service)
  - [Product Service](#product-service)
  - [Cart Service](#cart-service)
  - [Shared Library (`@myapp/libs`)](#shared-library-myapplibs)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)

---

## Architecture Overview

```
                         ┌─────────────────────┐
                         │       Client         │
                         └─────────┬───────────┘
                                   │  HTTP
                                   ▼
                    ┌──────────────────────────────┐
                    │     API Gateway  (:4000)      │
                    │  ┌────────────────────────┐   │
                    │  │ Service Discovery (YAML)│   │
                    │  │ JWT Authentication      │   │
                    │  │ Request Forwarding      │   │
                    │  │ Timeout & Error Handling│   │
                    │  └────────────────────────┘   │
                    └──────┬──────┬──────┬──────────┘
                           │      │      │
              ┌────────────┘      │      └────────────┐
              ▼                   ▼                    ▼
   ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
   │ User Service     │ │ Product Service  │ │ Cart Service     │
   │ (:4001)          │ │ (:4002)          │ │ (:4003)          │
   │                  │ │                  │ │                  │
   │ Controller       │ │ Controller       │ │ Controller       │
   │ Repository       │ │ Repository       │ │ Repository       │
   │ Model (Mongoose) │ │ Model (Mongoose) │ │ Model (Mongoose) │
   └────────┬─────────┘ └────────┬─────────┘ └────────┬─────────┘
            │                    │                     │
            └────────────────────┼─────────────────────┘
                                 ▼
                    ┌──────────────────────────┐
                    │   MongoDB Replica Set     │
                    │  (3-node: 27017–27019)    │
                    └──────────────────────────┘
```

### Request Lifecycle

1. **Client** sends a request to the API Gateway at `/api/v1/<service-path>`.
2. **Rate Limiter middleware** checks the client's IP against an in-memory request counter. If the IP has exceeded the allowed number of requests within the current time window, the request is rejected with `429 Too Many Requests`.
3. **Service Discovery middleware** matches the request path against the YAML service registry and attaches the target service config to the request.
4. **Authentication middleware** checks if the target service requires JWT authentication. If so, it extracts and verifies the token from an httpOnly cookie.
5. **Request Forwarding** — the gateway constructs the upstream URL, forwards the request via `fetch()` with a 10-second `AbortController` timeout, and streams the response (including `Set-Cookie` headers) back to the client.
6. **Error Handling** maps upstream failures to appropriate HTTP status codes (401, 403, 404, 504, 500) with descriptive messages.

---

## Design Patterns & Engineering Highlights

### Architectural Patterns

| Pattern | Where It's Used | Why It Matters |
| ------- | --------------- | -------------- |
| **Microservices Architecture** | Entire system — each domain (users, products, cart) is an independent service | Enables independent deployment, scaling, and fault isolation |
| **API Gateway / Reverse Proxy** | `api-gateway` | Single entry point for all clients; centralizes cross-cutting concerns like auth and routing |
| **Repository Pattern** | `repository.*.ts` in every service | Abstracts database operations behind a clean interface; controllers never touch Mongoose directly |
| **MVC (Model-View-Controller)** | `model.*.ts` → `controller.*.ts` → `index.*.ts` (router) | Clear separation between data schema, business logic, and HTTP routing |
| **Middleware Pipeline** | Express middleware chain in gateway and services | Composable request processing — service discovery, authentication, and body parsing are independent, reusable middleware |
| **YAML-Driven Service Discovery** | `libs/services.yaml` + `libs/src/utils.ts` | Declarative service registry — adding a new service requires zero code changes to the gateway |

### Security Patterns

| Concern | Implementation |
| ------- | -------------- |
| **Password Hashing** | bcrypt with 10 salt rounds — passwords are never stored in plaintext |
| **JWT Authentication** | Signed tokens with configurable secret and 1-hour expiry |
| **httpOnly Cookies** | Tokens are stored in httpOnly cookies — inaccessible to client-side JavaScript, mitigating XSS token theft |
| **Input Validation** | Zod schemas for request query/body validation with type coercion; custom regex validators for password strength, email, and mobile number |
| **Password Strength Enforcement** | Requires uppercase, lowercase, digit, and special character (`*@!#$%`), minimum 6 characters |
| **Field Projection** | Password field is excluded (`select('-password')`) from all public user queries |
| **Schema-Level Sanitization** | Mongoose schemas enforce `lowercase` and `trim` on user-input fields, preventing case-sensitivity issues |
| **Rate Limiting** | Custom in-memory IP-based rate limiter on the gateway — limits requests per IP within a sliding time window, returning `429 Too Many Requests` to prevent abuse and protect upstream services |
| **Request Timeout** | 10-second `AbortController` timeout on upstream requests prevents hanging connections |
| **Error Message Isolation** | Generic error messages returned to clients — internal details are never leaked |

### Code Quality Patterns

| Practice | Details |
| -------- | ------- |
| **Strict TypeScript** | `strict: true`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `isolatedModules` — the strictest possible TS configuration |
| **ES Modules** | Full ESM (`"type": "module"`) with `NodeNext` module resolution — modern Node.js conventions |
| **Type Inference from Schema** | Mongoose `InferSchemaType` and `HydratedDocument` derive TypeScript types directly from schemas, keeping types and models in sync |
| **npm Workspaces Monorepo** | All services and shared code are managed as workspace packages — single `npm install`, shared `node_modules`, cross-package references via `@myapp/libs` |
| **Declarative Configuration** | Service routing is data-driven (YAML), not hardcoded — adding services is a config change, not a code change |

---

## Tech Stack

| Layer | Technology | Version |
| ----- | ---------- | ------- |
| **Runtime** | Node.js | ES Modules |
| **Language** | TypeScript | 6.0 |
| **Web Framework** | Express | 5.x |
| **Database** | MongoDB (Mongoose ODM) | Mongoose 9.x |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) | 9.x |
| **Password Hashing** | bcrypt | 6.x |
| **Validation** | Zod | 4.x |
| **Config Parsing** | yaml | 2.x |
| **Dev Server** | tsx (watch mode) | — |
| **Package Management** | npm workspaces | — |

---

## Project Structure

```
ecommerce-backend-restful-api/
├── apps/
│   ├── api-gateway/                # Reverse proxy & request router
│   │   └── src/
│   │       ├── index.ts            # Express app, middleware chain, request forwarding
│   │       └── utils.ts            # Service discovery, JWT auth, query param builder
│   │
│   ├── user-service/               # User domain service
│   │   └── src/
│   │       ├── server.user.ts      # Express app bootstrap & DB connection
│   │       ├── index.user.ts       # Route definitions
│   │       ├── controller.user.ts  # Request handlers & business logic
│   │       ├── repository.user.ts  # MongoDB data access layer
│   │       ├── model.user.ts       # Mongoose schema & TypeScript types
│   │       ├── config.db.user.ts   # Database connection config
│   │       └── utils.user.ts       # Password hashing, validators
│   │
│   ├── product-service/            # Product catalog service
│   │   └── src/
│   │       ├── server.products.ts  # Express app bootstrap & DB connection
│   │       ├── index.products.ts   # Route definitions
│   │       ├── controller.products.ts  # Request handlers & business logic
│   │       ├── repository.products.ts  # MongoDB data access layer
│   │       ├── model.products.ts   # Mongoose schema & TypeScript types
│   │       ├── config.db.ts        # Database connection config
│   │       └── utils.products.ts   # Zod query validation schema
│   │
│   └── cart-service/               # Shopping cart service
│       └── src/
│           ├── server.cart.ts      # Express app bootstrap & DB connection
│           ├── index.cart.ts       # Route definitions
│           ├── controller.cart.ts  # Request handlers & business logic
│           ├── repository.cart.ts  # MongoDB data access layer
│           ├── model.cart.ts       # Mongoose schema & TypeScript types
│           └── config.db.cart.ts   # Database connection config
│
├── libs/                           # Shared library package (@myapp/libs)
│   ├── services.yaml               # Service registry (ports, paths, auth flags)
│   └── src/
│       ├── index.ts                # Public exports
│       └── utils.ts                # ServiceType interface, YAML loader, type definitions
│
├── dev.sh                          # One-command development startup script
├── start.sh                        # One-command production build & startup script
└── package.json                    # Workspace root (npm workspaces config)
```

Each service follows the same **layered architecture**:

```
Router (index.*.ts)  →  Controller (controller.*.ts)  →  Repository (repository.*.ts)  →  Model (model.*.ts)
   ↕ HTTP                  ↕ Business Logic                ↕ Data Access                   ↕ Schema
```

---

## Service Breakdown

### API Gateway

**Port:** 4000 | **Role:** Single entry point, reverse proxy, cross-cutting concerns

The gateway is the only service exposed to clients. It handles:

- **YAML-Based Service Discovery** — reads `libs/services.yaml` at startup to build a service registry. Incoming request paths are matched against each service's `context` array to determine the upstream target.
- **Conditional JWT Authentication** — only services with `auth: true` in the YAML config require a valid token. The cart service requires authentication; user and product services do not.
- **Request Forwarding** — constructs the full upstream URL (including query parameters), forwards the request via the Fetch API, and relays the response back to the client. `Set-Cookie` headers from upstream services are passed through transparently.
- **Timeout Enforcement** — every upstream request has a 10-second timeout via `AbortController`. Timed-out requests return `504 Gateway Timeout`.
- **Rate Limiting** — a custom in-memory rate limiter tracks request counts per client IP. Clients exceeding the threshold within the time window receive a `429 Too Many Requests` response. The counter resets automatically at the end of each window.
- **Error Propagation** — upstream HTTP errors (401, 403, 404, 500) are caught and mapped to client-friendly error responses.

**Middleware Chain:**

```
rateLimiter → /api/v1/* → serviceDiscovery → authenticateRequest → forwardRequest
```

### User Service

**Port:** 4001 | **Auth Required:** No

Handles user registration, authentication, and profile lookup.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/users/signup` | Register a new user |
| POST | `/users/signin` | Authenticate and receive JWT cookie |
| GET | `/users/:username` | Retrieve user profile (password excluded) |

**Signup Payload:**

```json
{
  "username": "johndoe",
  "name": { "first": "John", "middle": "", "last": "Doe" },
  "email": "john@example.com",
  "password": "Str0ng@Pass",
  "mobile": "1234567890",
  "gender": "Male"
}
```

**Validation Rules:**

| Field | Rule |
| ----- | ---- |
| `username` | Required, unique (case-insensitive), stored lowercase |
| `name.first` | Required |
| `email` | Must match RFC-style email pattern |
| `mobile` | Must be exactly 10 digits |
| `gender` | Must be `Male`, `Female`, or `Other` |
| `password` | Min 6 chars; must include uppercase, lowercase, digit, and one of `*@!#$%` |

**Authentication Flow:**
1. User signs in with username and password.
2. Password is verified against the bcrypt hash stored in MongoDB.
3. A JWT is generated containing `{email, name, gender, username}` with a 1-hour expiry.
4. The token is set as an **httpOnly cookie** (`maxAge: 1 hour`) in the response.
5. Subsequent requests to protected services (e.g., cart) include this cookie automatically.

**Repository Layer:**
- `createUser()` — inserts a new user document.
- `readUser()` — chainable query builder supporting filters (gender, name, email, username), field projection (`-password`), sorting (`createdAt` descending), and pagination.
- `readUserForAuth()` — retrieves a single user **with** password for authentication.
- `deleteUserByUsername()` — removes a user by username.

### Product Service

**Port:** 4002 | **Auth Required:** No

Handles the product catalog with search, filtering, and pagination.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/products` | List products (filterable, paginated) |
| GET | `/products/:id` | Get a single product by ID |
| POST | `/products` | Create a new product |

**Query Parameters for `GET /products`:**

| Parameter | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `page` | integer | `1` | Page number (must be > 0) |
| `limit` | integer | `10` | Items per page (max `100`) |
| `name` | string | — | Filter by product name |
| `category` | string | — | Filter by category |
| `price` | number | — | Exact price match (overrides min/max) |
| `minPrice` | number | `0` | Minimum price filter |
| `maxPrice` | number | `Infinity` | Maximum price filter |

All query parameters are validated and type-coerced via a **Zod schema** before reaching the controller — invalid queries are rejected with descriptive error messages.

**Create Product Payload:**

```json
{
  "name": "Running Shoes",
  "description": "Lightweight running shoes",
  "category": "Footwear",
  "price": 99.99
}
```

The `imageUrl` field defaults to an empty array on creation.

### Cart Service

**Port:** 4003 | **Auth Required:** Yes (JWT cookie required)

Manages shopping cart operations. This is the only service that requires authentication — the API gateway verifies the JWT token before forwarding requests.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/cart/:userId` | Fetch all cart items for a user |
| POST | `/cart/:userId` | Add an item to cart (or increment quantity if it exists) |
| DELETE | `/cart/:userId` | Decrement item quantity (or remove if quantity reaches 0) |

**POST / DELETE Body:**

```json
{ "productId": "<MongoDB ObjectId>" }
```

**Cart Logic:**
- **Adding:** If the product already exists in the user's cart, the quantity is incremented. Otherwise, a new cart entry is created with `quantity: 1`.
- **Removing:** If the item's quantity is greater than 1, it is decremented. If the quantity is 1, the cart entry is deleted entirely.

**Data Model:** Cart documents reference both the `users` and `products` collections via MongoDB `ObjectId`, establishing relationships between domains without tight coupling.

### Shared Library (`@myapp/libs`)

**Package:** `@myapp/libs` | **Role:** Cross-cutting utilities shared across all services

The shared library is an internal npm workspace package that provides:

- **`ServiceType` Interface** — typed definition for service configuration (name, URL, port, context paths, auth flag).
- **Extended `Request` Type** — augments the Express `Request` type with `service` (resolved service config) and `payload` (decoded JWT payload) properties.
- **`getAllServices()`** — parses `services.yaml` and returns the full service registry.
- **`getServiceConfig(name)`** — retrieves a specific service's configuration by name.

**Service Registry (`services.yaml`):**

```yaml
- name: "user-service"
  context: ["/users"]
  url: "http://10.156.14.235"
  port: 4001
  auth: false

- name: "product-service"
  context: ["/products"]
  url: "http://10.156.14.235"
  port: 4002
  auth: false

- name: "cart-service"
  context: ["/cart"]
  url: "http://10.156.14.235"
  port: 4003
  auth: true
```

Adding a new microservice to the system requires only:
1. Adding an entry to `services.yaml`.
2. Deploying the new service.

No gateway code changes needed.

---

## API Reference

All endpoints are accessible through the API Gateway at `http://localhost:4000/api/v1`.

### Gateway

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/` | Health check — returns `Hello from API Gateway!` |

### Users (`/api/v1/users`)

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| POST | `/api/v1/users/signup` | No | Register a new user |
| POST | `/api/v1/users/signin` | No | Login — sets JWT httpOnly cookie |
| GET | `/api/v1/users/:username` | No | Get user profile (password excluded) |

### Products (`/api/v1/products`)

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| GET | `/api/v1/products` | No | List products with filters and pagination |
| GET | `/api/v1/products/:id` | No | Get a single product by ID |
| POST | `/api/v1/products` | No | Create a new product |

### Cart (`/api/v1/cart`)

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| GET | `/api/v1/cart/:userId` | Yes | Get all cart items for a user |
| POST | `/api/v1/cart/:userId` | Yes | Add item to cart / increment quantity |
| DELETE | `/api/v1/cart/:userId` | Yes | Decrement quantity / remove item |

---

## Getting Started

### Prerequisites

- **Node.js** (with ES Module support)
- **MongoDB** replica set (3-node)

### Installation

```bash
# Clone the repository
git clone https://github.com/KumarShubhaam/ecommerce-backend-restful-api.git
cd ecommerce-backend-restful-api

# Install all workspace dependencies (root + all services + libs)
npm install
```

> **Important:** The shared `libs` package must be built before running any service. Services import from `@myapp/libs`, which resolves to the compiled `dist/` output.

### Quick Start (Development)

Use the provided shell script to build libs and start all services with hot reload in one command:

```bash
./dev.sh
```

This will:
1. Build the shared library (`libs`).
2. Start all four services in parallel with `tsx watch` (hot reload on file changes).

### Quick Start (Production)

```bash
./start.sh
```

This will:
1. Build the shared library.
2. Compile all services with `tsc`.
3. Start all compiled services in parallel.

### Manual Start (Per-Service)

```bash
# 1. Build shared library first (required once)
cd libs && npm run build

# 2. Start individual services in separate terminals
cd apps/api-gateway    && npm run dev   # :4000
cd apps/user-service   && npm run dev   # :4001
cd apps/product-service && npm run dev  # :4002
cd apps/cart-service   && npm run dev   # :4003
```

---

## Environment Variables

| Variable | Used By | Description | Default |
| -------- | ------- | ----------- | ------- |
| `PORT` | API Gateway | Gateway listen port | `4000` |
| `JWT_SECRET` | API Gateway, User Service | Secret key for JWT signing and verification | — |

Service ports and URLs are configured in `libs/services.yaml`.

---

## Scripts

### Root

| Script | Command |
| ------ | ------- |
| `./dev.sh` | Build libs + start all services in dev mode (hot reload) |
| `./start.sh` | Build libs + compile all services + start in production mode |

### Per Service

| Script | Command | Description |
| ------ | ------- | ----------- |
| `npm run build` | `tsc` | Compile TypeScript to JavaScript |
| `npm run dev` | `tsx watch src/*.ts` | Start with hot reload (development) |
| `npm start` | `node dist/*.js` | Run compiled output (production) |

---

## Author

**Shubham Kumar** — [GitHub](https://github.com/KumarShubhaam)


