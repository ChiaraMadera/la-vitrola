# Tienda de Vinilos — Trabajo Final Integrador

Aplicación web de tienda virtual de discos de vinilo desarrollada con React, Node.js, Express y SQLite.

## Estructura del proyecto

```text
tienda-vinilos/
├── backend/          # API REST (Node.js + Express + SQLite)
├── frontend/         # Interfaz web (React + Vite)
└── docs/             # Documentación y planificación del TP
```

## Requisitos previos

- Node.js 18 o superior
- npm
- Git

## Instalación y ejecución local

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

El servidor corre por defecto en `http://localhost:3001`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

La aplicación corre por defecto en `http://localhost:5173`.

## Contrato de la API (acuerdo entre Frontend y Backend)

### Modelo de producto (vinilo)

```json
{
  "id": 1,
  "title": "Abbey Road",
  "artist": "The Beatles",
  "description": "Edición remasterizada en vinilo de 180g.",
  "price": 45000,
  "stock": 5,
  "imageUrl": "https://example.com/abbey-road.jpg"
}
```

### Endpoints

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica que el servidor esté activo |
| `GET` | `/api/products` | Devuelve el listado de productos disponibles |
| `GET` | `/api/products/:id` | Devuelve el detalle de un producto |
| `POST` | `/api/orders` | Registra una compra, guarda su detalle y actualiza el stock |

### Ejemplo de payload para `POST /api/orders`

```json
{
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

### Ejemplo de respuesta exitosa (`201 Created`)

```json
{
  "orderId": 10,
  "createdAt": "2026-12-01T15:30:00.000Z",
  "total": 125000,
  "items": [
    { "productId": 1, "title": "Abbey Road", "quantity": 2, "unitPrice": 45000, "subtotal": 90000 },
    { "productId": 3, "title": "Dark Side of the Moon", "quantity": 1, "unitPrice": 35000, "subtotal": 35000 }
  ]
}
```

## Flujo de trabajo con Git

1. Mantener `main` siempre estable y funcional.
2. Cada integrante trabaja en su propia rama creada desde `main`:
   - `feat/backend-api` (Integrante 1: Backend + SQLite)
   - `feat/frontend-catalogo` (Integrante 2: Estructura, Home, Catálogo y Detalle)
   - `feat/frontend-carrito` (Integrante 3: Carrito, Checkout, Integración API y Docs)
3. Antes de empezar a trabajar cada día, actualizar desde `main`:
   ```bash
   git checkout main
   git pull origin main
   git checkout tu-rama
   git merge main
   ```
4. Al terminar una funcionalidad, subir la rama y abrir un Pull Request hacia `main`.
