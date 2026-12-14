# Mejora 4 — Colección de Postman versionada en el repositorio

**Fecha:** 13/12/2026  
**Rama sugerida:** `feat/coleccion-postman`  
**Alcance:** Documentación y pruebas de API (`docs/postman/`)

---

## 1. Objetivo
Versionar dentro del repositorio una **colección de Postman (v2.1)** lista para importar en Postman o Thunder Client, cubriendo el flujo completo de la API REST de La Vitrola: catálogo público, compras, CRUD administrativo con `x-admin-key` y casos de error controlados (`400`, `403`, `404`).

---

## 2. Cambios realizados

| Archivo | Tipo | Descripción |
| --- | --- | --- |
| `docs/postman/la-vitrola.postman_collection.json` | Nuevo | Colección Postman v2.1 con 4 variables (`baseUrl`, `adminKey`, `productId`, `createdProductId`), 4 carpetas y **17 requests** con scripts automáticos `pm.test(...)`. |
| `docs/postman/README.md` | Nuevo | Guía breve con los pasos de importación, configuración de variables y detalle de carpetas incluidas. |

### Estructura de la colección (17 requests)
1. **1. Salud y Catálogo (Público):**
   - `GET /api/health` (`200`)
   - `GET /api/products` (`200`)
   - `GET /api/products/{{productId}}` (`200`)
   - `GET /api/products/title?title=Abbey` (`200`)
   - `GET /api/products/artist?artist=Beatles` (`200`)
   - `GET /api/products/genre?genre=Rock` (`200`)
2. **2. Compras (Público):**
   - `POST /api/orders` válido (`201`, valida `order_id`, código `VIT-...` y `total`)
3. **3. Administración — CRUD (`x-admin-key`):**
   - `POST /api/products` (`201`, guarda automáticamente el `id` creado en `createdProductId`)
   - `PUT /api/products/{{createdProductId}}` (`200`, actualiza precio y stock)
   - `DELETE /api/products/{{createdProductId}}` (`200`, elimina el disco de prueba)
4. **4. Casos de Error (400, 403, 404):**
   - `400` — Crear vinilo con condición inválida (`condition: "usado"`)
   - `400` — Compra sin ítems (`items: []`)
   - `400` — Compra con stock insuficiente (`quantity: 9999`)
   - `403` — Crear vinilo sin header `x-admin-key`
   - `403` — Crear vinilo con `x-admin-key` incorrecta
   - `404` — Obtener vinilo inexistente (`id: 99999`)
   - `404` — Compra con vinilo inexistente (`productId: 99999`)

---

## 3. Pruebas y verificaciones realizadas

1. **Validación estructural del JSON:**
   - Parseo automático con Node.js confirmando esquema válido (`La Vitrola — API REST`, `4` carpetas, `17` requests, variables definidas correctamente).
2. **Verificación contra el backend real:**
   - Se comprobaron las rutas, payloads y códigos HTTP devueltos por el servidor (`200` en `/api/health` y `/api/products`, `201` en alta administrativa, `400` en compra sin ítems, `403` en solicitudes sin clave o con clave inválida, `404` en consultas/compras con ID `99999`), coincidiendo exactamente con las aserciones `pm.test(...)` configuradas en la colección.
3. **Encadenamiento del CRUD de prueba:**
   - El request `Crear vinilo (Admin)` guarda el `id` generado en `createdProductId` para que `Actualizar` y `Eliminar` operen sobre el registro temporal sin afectar los 17 vinilos del catálogo base.

