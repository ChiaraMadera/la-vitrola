# Planificación del Proyecto — Tienda de Vinilos

## A. Datos del equipo

- **Nombre de la tienda:** (Completar)
- **Integrantes:**
  1. Nombre y Apellido — Backend y Base de Datos
  2. Nombre y Apellido — Frontend (Estructura, Home y Catálogo)
  3. Nombre y Apellido — Frontend (Carrito, Checkout e Integración)
- **Contacto del grupo:** (Completar si corresponde)

## B. Descripción y alcance

- **Descripción general:** Tienda virtual de discos de vinilo que permite explorar un catálogo, consultar el detalle y stock de cada álbum, gestionar un carrito de compras y confirmar una compra ficticia con registro en base de datos.
- **Objetivo:** Integrar frontend, backend y base de datos relacional en una aplicación web funcional desarrollada de forma colaborativa.
- **Funcionalidades obligatorias:**
  - Catálogo de vinilos con nombre, artista, descripción, precio y stock.
  - Carrito de compras con alta, modificación de cantidades (respetando stock), baja, subtotales y total.
  - Confirmación de compra con registro en SQLite (`orders` y `order_items`) y actualización de stock.
- **Funcionalidades opcionales (si queda tiempo luego del alcance obligatorio):**
  - Búsqueda por nombre/artista.
  - Filtro por género musical.
  - Historial de compras.

## C. Organización y distribución de tareas

| Integrante | Rama Git | Responsabilidades |
| --- | --- | --- |
| Integrante 1 | `feat/backend-api` | Esquema SQLite (`products`, `orders`, `order_items`), seed inicial, API REST con Express, validaciones, transacción de compra y colección de Postman. |
| Integrante 2 | `feat/frontend-catalogo` | Estructura base de React, navegación, diseño responsive, Home, Catálogo y vista de detalle del producto. |
| Integrante 3 | `feat/frontend-carrito` | Estado del carrito (`CartContext`), pantalla de carrito, resumen y confirmación de compra, integración con API REST y coordinación de documentación. |

## D. Modelo de datos (SQLite)

- `products`: `id`, `title`, `artist`, `description`, `price`, `stock`, `image_url`
- `orders`: `id`, `created_at`, `total`
- `order_items`: `id`, `order_id` (FK -> `orders.id`), `product_id` (FK -> `products.id`), `quantity`, `unit_price`
