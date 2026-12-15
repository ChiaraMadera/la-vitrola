# Arquitectura y Decisiones Técnicas — La Vitrola

Documento de referencia rápida sobre cómo se conectan las capas de **La Vitrola** y el **por qué** detrás de las decisiones técnicas clave del proyecto.

---

## 1. Vista general del sistema

```mermaid
flowchart LR
  subgraph FE["Frontend (React 19 + Vite 6)"]
    UI["Páginas SPA (React.lazy)"]
    CTX["StoreContext / ToastContext"]
    API["Capa de servicios (services/api.js)"]
    UI --> CTX --> API
  end

  subgraph BE["Backend (Node.js + Express 4)"]
    MW["CORS + express.json + Rate Limit"]
    RT["Routes (products, orders, coupons, docs)"]
    CT["Controllers + Coupons Service"]
    MW --> RT --> CT
  end

  subgraph DB["SQLite (better-sqlite3)"]
    T1["products"]
    T2["orders + order_items"]
    T3["coupons"]
  end

  API -->|"/api (Vite proxy en dev)"| MW
  CT -->|"SQL parametrizado / Transacciones ACID"| T1
  CT --> T2
  CT --> T3
```

---

## 2. Flujo transaccional de checkout (`POST /api/orders`)

```mermaid
sequenceDiagram
  actor U as Usuario
  participant FE as CheckoutPage (React)
  participant BE as Express API
  participant DB as SQLite (ACID)

  U->>FE: Ingresa cupón (ej. VINILO10)
  FE->>BE: POST /api/coupons/validate
  BE->>DB: SELECT * FROM coupons
  DB-->>BE: Cupón vigente y activo
  BE-->>FE: 200 OK (discount_amount calculado en servidor)

  U->>FE: Confirmar compra
  FE->>BE: POST /api/orders (items + coupon_code)
  BE->>DB: BEGIN TRANSACTION
  Note over BE,DB: Consolida productId duplicados, valida stock y cupón, calcula total en servidor
  alt Stock o cupón inválido
    BE->>DB: ROLLBACK
    BE-->>FE: 400 / 404 (mensaje claro)
    FE->>BE: GET /api/products (refresca stock real)
  else Todo válido
    BE->>DB: INSERT orders + order_items, UPDATE stock y coupons.used_count
    BE->>DB: COMMIT
    BE-->>FE: 201 Created (order_id, code VIT-XXXXXX, total)
    FE->>BE: GET /api/products (sincroniza inventario)
    FE-->>U: Muestra comprobante imprimible + link a /pedidos
  end
```

---

## 3. Decisiones técnicas clave (ADRs)

| Decisión | Problema que resuelve | Tradeoff / Justificación |
| --- | --- | --- |
| **Descuentos y cupones calculados 100% en servidor** | Evita que un cliente manipule `discount` desde DevTools para alterar el total final. | El frontend muestra una vista previa validada vía `POST /api/coupons/validate`, pero `POST /api/orders` ignora cualquier `discount` enviado por el cliente y recalcula todo dentro de la transacción SQLite. |
| **Consolidación de `productId` duplicados en `orders.controller.js`** | Enviar dos ítems con el mismo ID podía pasar el chequeo individual y fallar con `500` en el `CHECK (stock >= 0)`. | Se suman cantidades por `productId` en un `Map` antes de validar stock, garantizando respuesta `400` y una fila unificada en `order_items`. |
| **Paginación, filtros y ordenamiento en SQL (retrocompatible)** | Filtrar todo en memoria en React no escala a catálogos grandes. | `GET /api/products` ejecuta `WHERE` parametrizado, `ORDER BY` con allow-list fija (sin riesgo de SQL injection) y `LIMIT`/`OFFSET` cuando recibe query params, manteniendo el array plano si se llama sin parámetros. |
| **Precio histórico (`unit_price`) en `order_items`** | Si un vinilo cambia de precio o se elimina del catálogo, las órdenes pasadas no deben alterarse. | `GET /api/orders/:code` y `GET /api/orders?email=` hacen `LEFT JOIN` a `products` para metadata visual, pero siempre calculan subtotales usando `order_items.unit_price`. |
| **Separación `app.js` / `index.js` + `node:test` con SQLite temporal** | Permite probar HTTP real sin pisar `data/store.db` ni chocar con el puerto `:3001`. | `createApp()` se monta en puerto efímero (`listen(0)`) con `DB_PATH` en `os.tmpdir()`, logrando 21 tests de integración en ~1 segundo sin dependencias externas de testing. |
| **`x-admin-key` solo en Backend / Postman (nunca en React)** | Evita exponer credenciales administrativas en el bundle público del navegador. | Sin autenticación de usuarios/JWT (fuera del alcance del TP), el CRUD admin se opera mediante Postman o Swagger UI (`/api/docs`) con el header `x-admin-key`. |
| **Rate limiting + CORS explícito** | Previene abuso sobre endpoints públicos (`/api/products`, `/api/orders`, `/api/coupons`) y elimina CORS wildcard (`*`). | `express-rate-limit` por router y `CORS_ORIGIN` configurable por entorno (default `http://localhost:5173`). |
| **Accesibilidad WCAG AA, SEO + JSON-LD y `React.lazy`** | Mejora usabilidad por teclado/lector de pantalla, indexabilidad y tiempo de carga inicial. | Skip-link, foco en transiciones, contrastes >= 4.5:1, `usePageMeta` con Open Graph/JSON-LD, `fetchPriority="high"` en imágenes LCP y rutas secundarias cargadas bajo demanda. |
