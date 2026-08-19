# Scaleable Chat

A realtime chat application built with Next.js, Node.js, Socket.IO, Redis Pub/Sub, Kafka, Prisma, and PostgreSQL.

This repository is customized and maintained by Shwetanj Srey as a portfolio project for practicing distributed messaging patterns in a full-stack TypeScript monorepo.

## Features

- Realtime public-room messaging with Socket.IO
- Next.js App Router client with connection-state feedback
- Message payloads with author, timestamp, and generated ids
- Redis Pub/Sub fan-out between socket instances
- Kafka producer/consumer flow for asynchronous persistence
- Prisma schema for storing messages in PostgreSQL
- Turborepo workspace with shared lint and TypeScript configuration

## Architecture

```text
Next.js client
    |
Socket.IO
    |
Node.js gateway
    |
Redis Pub/Sub  --> broadcast to connected clients
    |
Kafka topic    --> consumer writes messages with Prisma
    |
PostgreSQL
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- Yarn 1.x
- Docker Desktop

Install dependencies:

```sh
yarn install
```

Create your local environment file:

```sh
copy .env.example .env
```

Start Redis, Kafka, and PostgreSQL:

```sh
yarn infra:up
```

Generate Prisma Client and apply the database migration:

```sh
yarn db:generate
yarn db:migrate
```

Run the app:

```sh
yarn dev
```

Open the web app:

```text
http://localhost:3000
```

The docs app runs at:

```text
http://localhost:3001
```

The socket server runs at:

```text
http://localhost:8000
```

### Useful Commands

```sh
yarn lint
yarn build
yarn infra:down
```

## Environment

The default `.env.example` is configured for Docker Compose:

```sh
DATABASE_URL=postgresql://chat_user:chat_password@localhost:5432/scaleable_chat?schema=public
REDIS_HOST=localhost
REDIS_PORT=6379
KAFKA_BROKERS=localhost:9092
NEXT_PUBLIC_SOCKET_URL=http://localhost:8000
```

## Workspace

- `apps/web`: Next.js chat client
- `apps/server`: Node.js Socket.IO, Redis, Kafka, and Prisma server
- `packages/ui`: shared React UI package
- `packages/eslint-config`: shared lint rules
- `packages/typescript-config`: shared TypeScript configs

## Notes

Do not commit your real `.env` file. If Docker Desktop is not running, the server will not be able to connect to Redis, Kafka, or PostgreSQL. Start Docker Desktop first, then run `yarn infra:up`.
Faulty right now working on making this work right now. will update soon.
