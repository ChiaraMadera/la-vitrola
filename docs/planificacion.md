# Planificación del Proyecto — Tienda de Vinilos

## A. Datos del equipo

- **Nombre de la tienda:** La Vitrola
- **Integrantes:**
  1. Katerin Sepúlveda Ibacache — Backend y Base de Datos
  2. Liberata del Carmen Aramayo — Frontend (Estructura, Home y Catálogo)
  3. Chiara Madera — Frontend (Carrito, Checkout e Integración)
- **Contacto del grupo:** (Completar si corresponde)

## B. Descripción y alcance

- **Descripción general:** Tienda virtual de discos de vinilo que permite explorar un catálogo, consultar el detalle y stock de cada álbum, gestionar un carrito de compras y confirmar una compra ficticia con registro en SQLite.
- **Objetivo:** Integrar frontend, backend y base de datos relacional en una aplicación web funcional desarrollada de forma colaborativa.
- **Funcionalidades del proyecto:**
  - Catálogo con título, artista, descripción, condición, género, año, precio, stock e imagen.
  - Consulta del catálogo y detalle de productos.
  - Búsqueda de productos por título, artista y género musical.
  - Carrito con altas, modificación de cantidades respetando stock, bajas, subtotales y total.
  - Confirmación de compra con datos del cliente y envío.
  - Registro de la compra y sus artículos en SQLite, con actualización de stock dentro de una transacción.
  - Operaciones administrativas para crear, actualizar y eliminar productos, protegidas mediante una clave enviada en el encabezado `x-admin-key`.
- **Pendientes/opcionales:**
  - Historial de compras.

## C. Organización y distribución de tareas

| Integrante | Rama Git | Responsabilidades |
| --- | --- | --- |
| Integrante 1 | `feat/backend-api` | Esquema SQLite; inicialización de tablas y seed; API REST de productos (listado, detalle, búsqueda por título/artista/género y CRUD administrativo); protección administrativa con `x-admin-key`; validaciones; registro transaccional de compras y actualización de stock; documentación y pruebas de API. |
| Integrante 2 | `feat/frontend-catalogo` | Estructura base de React, navegación, diseño responsive, Home, Catálogo y vista de detalle del producto. |
| Integrante 3 | `feat/frontend-carrito` | Estado del carrito (`CartContext`), pantalla de carrito, resumen y confirmación de compra, integración con API REST y coordinación de documentación. |

## D. Modelo de datos (SQLite)

- `products`: `id`, `title`, `artist`, `description`, `condition`, `genre_music`, `year`, `featured`, `price`, `stock`, `image_url`.
  - `condition` acepta `vintage` o `nuevo`.
  - `featured` se almacena como `0` o `1`.
  - `price` y `stock` no pueden ser negativos.
- `orders`: `id`, `code`, `created_at`, `customer`, `email`, `shipping_method`, `address`, `payment_method`, `discount`, `shipping_cost`, `total`.
- `order_items`: `id`, `order_id` (FK → `orders.id`), `product_id` (FK → `products.id`), `quantity`, `unit_price`.
  - La cantidad debe ser mayor que cero.
  - Una compra y la reducción del stock se procesan en una transacción para evitar registros parciales.
