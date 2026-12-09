export const swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "Global Think Store API",
    version: "1.0.0",
    description: "API REST de e-commerce construida con Express, TypeScript, Prisma y PostgreSQL.",
  },
  servers: [{ url: "/api", description: "API v1" }],
  paths: {
    "/health": {
      get: {
        summary: "Healthcheck de la API y conexión a PostgreSQL",
        tags: ["System"],
        responses: {
          "200": { description: "API operativa" },
          "503": { description: "Base de datos no disponible" },
        },
      },
    },
    "/categories": {
      get: {
        summary: "Listar categorías ordenadas alfabéticamente",
        tags: ["Categories"],
        responses: { "200": { description: "Lista de categorías" } },
      },
    },
    "/products": {
      get: {
        summary: "Listar productos con paginación, búsqueda, categoría, ordenamiento y favoritos",
        tags: ["Products"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "perPage", in: "query", schema: { type: "integer", default: 8 } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" } },
          {
            name: "sortBy",
            in: "query",
            schema: { type: "string", enum: ["relevance", "price-asc", "price-desc", "rating-desc"] },
          },
          { name: "ids", in: "query", schema: { type: "string", example: "1,3,9" } },
        ],
        responses: { "200": { description: "Página de productos" } },
      },
    },
    "/products/{id}": {
      get: {
        summary: "Obtener detalle de un producto por ID",
        tags: ["Products"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Producto encontrado" },
          "404": { description: "Producto no encontrado" },
        },
      },
    },
    "/orders": {
      post: {
        summary: "Crear orden de compra con validación de stock y cálculo en servidor (ACID)",
        tags: ["Orders"],
        responses: {
          "201": { description: "Orden confirmada" },
          "400": { description: "Datos inválidos" },
          "409": { description: "Stock insuficiente" },
        },
      },
    },
    "/orders/{orderNumber}": {
      get: {
        summary: "Consultar orden por número de orden",
        tags: ["Orders"],
        parameters: [{ name: "orderNumber", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Detalle de la orden" },
          "404": { description: "Orden no encontrada" },
        },
      },
    },
  },
};
