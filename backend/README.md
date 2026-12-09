# Global Think Store — Backend API

API REST autoritativa construida con **Node.js**, **Express**, **TypeScript**, **Prisma ORM**, **Zod** y **PostgreSQL**, encargada del catálogo, validación de stock transaccional (ACID), cupones y gestión de órdenes.

## Arquitectura

Arquitectura en capas separada por dominio:

```text
routes/ ──▶ validators/ (Zod) ──▶ services/ ──▶ PostgreSQL (Prisma ORM)
                                      └──▶ middlewares/ (errorHandler, rateLimit, helmet, cors)
```

- **Documentación OpenAPI / Swagger UI (local)**: `http://localhost:3001/api/docs`
- **Definición OpenAPI**: [src/config/swagger.ts](./src/config/swagger.ts)
- **Esquema Prisma**: [prisma/schema.prisma](./prisma/schema.prisma)

## Esquema de Base de Datos

Esquema actual de PostgreSQL gestionado con Prisma ORM ([prisma/schema.prisma](./prisma/schema.prisma)):

```mermaid
%%{init: {
  'theme': 'base',
  'themeVariables': {
    'darkMode': true,
    'fontFamily': 'Consolas, Monaco, monospace',
    'background': '#0f172a',
    'primaryColor': '#1e1b4b',
    'primaryTextColor': '#e2e8f0',
    'primaryBorderColor': '#818cf8',
    'lineColor': '#38bdf8',
    'secondaryColor': '#0f172a',
    'tertiaryColor': '#1e293b',
    'textColor': '#e2e8f0'
  }
}}%%
erDiagram
    Category ||--o{ Product : "agrupa"
    Order ||--o{ OrderItem : "contiene"
    Product ||--o{ OrderItem : "figura en"

    Category {
        int id PK
        string name UK
        string slug UK
    }

    Product {
        int id PK
        string title
        string description
        decimal price
        string imageUrl
        int rating
        int stock
        int categoryId FK
        datetime createdAt
        datetime updatedAt
    }

    Coupon {
        int id PK
        string code UK
        int discountPercent
        boolean active
    }

    Order {
        int id PK
        string orderNumber UK
        string email
        string firstName
        string lastName
        string address
        string city
        string postalCode
        enum paymentMethod
        string couponCode
        decimal subtotal
        decimal discount
        decimal total
        enum status
        datetime createdAt
    }

    OrderItem {
        int id PK
        int orderId FK
        int productId FK
        int quantity
        decimal unitPrice
    }
```

## Inicio Rápido (Local con Docker)

1. Levantá PostgreSQL 16 desde la raíz del repositorio (puerto `5433`):
   ```bash
   docker compose up -d
   ```
2. Copiá `backend/.env.example` a `backend/.env` e instalá dependencias:
   ```bash
   cd backend
   copy .env.example .env
   npm install
   ```
3. Generá el cliente de Prisma, aplicá migraciones y cargá los 75 productos + cupones (`DESC10`, `GLOBAL10`):
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run prisma:seed
   ```
4. Iniciá el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```

## Scripts

```bash
npm run dev            # Modo watch con tsx
npm run build          # Compila el build de producción en dist/
npm start              # Ejecuta el build compilado (dist/server.js)
npm run typecheck      # Ejecuta tsc --noEmit
npm test               # Ejecuta tests de integración (Jest + Supertest)
npm run prisma:generate # Genera Prisma Client
npm run prisma:migrate # Aplica migraciones en desarrollo
npm run prisma:deploy  # Aplica migraciones en producción (Render / Supabase)
npm run prisma:seed    # Pobla PostgreSQL con categorías, 75 productos y cupones
```
