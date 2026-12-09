# Global Think Store

E-commerce de productos de tecnología construido con **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Motion** y **Jest + Testing Library**.

## Características principales

- **Catálogo con filtros y paginación sincronizados con la URL:** búsqueda con debounce, filtro por categoría, filtro de favoritos (`♥ Favoritos`) y ordenamiento por relevancia, precio y calificación.
- **Detalle de producto con Server Components (SSR):** carga directa en el servidor, metadata dinámica por producto (`generateMetadata`), estado de carga (`loading.tsx`) y 404 HTTP real (`not-found.tsx`).
- **Carrito persistente:** drawer animado con cálculo de subtotal en tiempo real, contador de unidades totales y persistencia en `localStorage`.
- **Checkout completo:** stepper de 3 pasos (*Carrito → Datos y pago → Confirmación*), validación de formulario, selección de método de pago (Tarjeta, Mercado Pago, Transferencia), cupones de descuento (`DESC10`) y generación de número de orden.
- **Tema claro / oscuro y accesibilidad:** preferencias persistidas en `localStorage`, soporte de `prefers-reduced-motion`, atributos ARIA y navegación semántica con `<Link>`.
- **Calidad automatizada:** suite de tests unitarios e integración con Jest + React Testing Library y pipeline de CI en GitHub Actions.

## Arquitectura

```mermaid
flowchart LR
  Browser["Browser (Client Components: SearchBar, Cart, Checkout)"] -->|SSR + Prefetch| NextServer["Next.js 15 App Router (Server Components: /detail/[id])"]
  Browser -->|REST / JSON| API["API / JSON Server (:3001)"]
  NextServer -->|getProductById| API
  Browser <-->|Cart & Favorites| Storage["localStorage"]
```

## Decisiones técnicas destacadas

- **Server Components en `/detail/[id]`:** evita el waterfall cliente (`useEffect`), habilita SEO dinámico por producto y responde HTTP 404 reales ante IDs inexistentes.
- **Navegación con `<Link>`:** habilita prefetch automático en Next.js, apertura en nueva pestaña y rastreo SEO.
- **Separación de estado y hooks:** `ProductsContext` delega lógica en `productsReducer`, `useProductFilters`, `useProductsCatalog` y `useStorePersistence` para facilitar el testeo aislado.
- **Formateo de moneda centralizado:** uso de `Intl.NumberFormat` en todo el catálogo, carrito y checkout.

## Requisitos previos

- [Node.js](https://nodejs.org/) v20+ (LTS)
- `npm`

## Instalación y ejecución local

Cloná el repositorio:

```bash
git clone https://github.com/NazarenoCarlesso/global-think-challenge-web.git
cd global-think-challenge-web
```

### 1. Levantar la API local

```bash
cd backend
npm install
npm start
```

La API queda disponible en `http://localhost:3001/products` y `http://localhost:3001/categories`.

### 2. Levantar el Frontend

En otra terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en tu navegador.

> **Despliegue estático en Vercel:** configurá `NEXT_PUBLIC_PRODUCTS_DATA_URL` apuntando al `db.json` público para resolver el catálogo sin servidor `json-server` adicional.

## Scripts de calidad (Frontend)

```bash
cd frontend
npx tsc --noEmit     # Verificación de tipos
npm run lint         # ESLint
npm test             # Suite de tests (Jest + Testing Library)
npm run build        # Build de producción
```

## Capturas

![Catálogo vista 1](./screenshots/screenshot_1.png)
![Catálogo vista 2](./screenshots/screenshot_2.png)
![Detalle de producto](./screenshots/screenshot_3.png)
![Carrito de compras](./screenshots/screenshot_4.png)
![Tema oscuro](./screenshots/screenshot_5.png)
![Vista responsive](./screenshots/screenshot_6.png)
