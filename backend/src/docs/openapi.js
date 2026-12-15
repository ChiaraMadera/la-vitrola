export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "La Vitrola — API REST",
    version: "1.0.0",
    description:
      "API REST de la tienda virtual de discos de vinilo La Vitrola (Node.js, Express y SQLite). Incluye catálogo paginado en SQL, cupones validados en servidor, compras transaccionales e historial de órdenes.",
  },
  servers: [
    {
      url: "http://localhost:3001",
      description: "Servidor local de desarrollo",
    },
  ],
  tags: [
    { name: "Health", description: "Estado del servicio" },
    { name: "Products", description: "Catálogo público y CRUD administrativo de vinilos" },
    { name: "Coupons", description: "Validación de cupones promocionales en servidor" },
    { name: "Orders", description: "Registro transaccional e historial de compras" },
  ],
  components: {
    securitySchemes: {
      AdminKeyAuth: {
        type: "apiKey",
        in: "header",
        name: "x-admin-key",
        description: "Clave administrativa configurada en ADMIN_KEY",
      },
    },
    schemas: {
      Product: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          title: { type: "string", example: "Abbey Road" },
          artist: { type: "string", example: "The Beatles" },
          description: { type: "string", example: "Remastered 180g vinyl edition." },
          condition: { type: "string", enum: ["vintage", "nuevo"], example: "nuevo" },
          genre_music: { type: "string", example: "Rock" },
          year: { type: "integer", example: 1969 },
          featured: { type: "boolean", example: true },
          price: { type: "number", example: 45000 },
          stock: { type: "integer", example: 5 },
          image_url: { type: "string", example: "/imagenes/PRODUCTOS/ARIRANG_BTS.jpg" },
        },
      },
      ProductInput: {
        type: "object",
        required: ["title", "artist", "description", "condition", "genre_music", "year", "price", "stock"],
        properties: {
          title: { type: "string", example: "Abbey Road" },
          artist: { type: "string", example: "The Beatles" },
          description: { type: "string", example: "Remastered 180g vinyl edition." },
          condition: { type: "string", enum: ["vintage", "nuevo"], example: "nuevo" },
          genre_music: { type: "string", example: "Rock" },
          year: { type: "integer", example: 1969 },
          featured: { type: "boolean", example: true },
          price: { type: "number", minimum: 0, example: 45000 },
          stock: { type: "integer", minimum: 0, example: 5 },
          image_url: { type: "string", example: "/imagenes/PRODUCTOS/ABBEY_ROAD_The_Beatles.jpg" },
        },
      },
      CouponValidateResponse: {
        type: "object",
        properties: {
          valid: { type: "boolean", example: true },
          code: { type: "string", example: "VINILO10" },
          discount_type: { type: "string", enum: ["percent", "fixed"], example: "percent" },
          discount_value: { type: "number", example: 10 },
          discount_amount: { type: "number", example: 9000 },
          min_subtotal: { type: "number", example: 0 },
        },
      },
      CreateOrderResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Compra registrada exitosamente" },
          order_id: { type: "integer", example: 10 },
          code: { type: "string", example: "VIT-482910" },
          subtotal: { type: "number", example: 90000 },
          discount: { type: "number", example: 9000 },
          coupon_code: { type: "string", nullable: true, example: "VINILO10" },
          shipping_cost: { type: "number", example: 8500 },
          total: { type: "number", example: 89500 },
        },
      },
      PaginatedProductsResponse: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Product" },
          },
          pagination: {
            type: "object",
            properties: {
              page: { type: "integer", example: 1 },
              limit: { type: "integer", example: 6 },
              total: { type: "integer", example: 8 },
              totalPages: { type: "integer", example: 2 },
              hasNext: { type: "boolean", example: true },
              hasPrev: { type: "boolean", example: false },
            },
          },
          filters: {
            type: "object",
            properties: {
              genres: {
                type: "array",
                items: { type: "string" },
                example: ["K-Pop", "Pop", "Rock"],
              },
            },
          },
        },
      },
      CreateOrderRequest: {
        type: "object",
        required: ["customer", "email", "shipping_method", "address", "payment_method", "items"],
        properties: {
          customer: { type: "string", example: "Sofía Martínez" },
          email: { type: "string", format: "email", example: "sofia@ejemplo.com" },
          shipping_method: { type: "string", example: "Envío a domicilio" },
          address: { type: "string", example: "Av. Corrientes 1240, CABA (CP C1043)" },
          payment_method: { type: "string", example: "Tarjeta de Crédito o Débito" },
          coupon_code: { type: "string", nullable: true, example: "VINILO10" },
          shipping_cost: { type: "number", example: 8500 },
          items: {
            type: "array",
            items: {
              type: "object",
              required: ["productId", "quantity"],
              properties: {
                productId: { type: "integer", example: 1 },
                quantity: { type: "integer", minimum: 1, example: 2 },
              },
            },
          },
        },
      },
      OrderDetail: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          code: { type: "string", example: "VIT-482910" },
          created_at: { type: "string", example: "2026-12-13 00:30:00" },
          customer: { type: "string", example: "Sofía Martínez" },
          email: { type: "string", example: "sofia@ejemplo.com" },
          shipping_method: { type: "string", example: "Envío a domicilio" },
          address: { type: "string", example: "Av. Corrientes 1240, CABA" },
          payment_method: { type: "string", example: "Tarjeta" },
          coupon_code: { type: "string", nullable: true, example: "VINILO10" },
          subtotal: { type: "number", example: 90000 },
          discount: { type: "number", example: 9000 },
          shipping_cost: { type: "number", example: 8500 },
          total: { type: "number", example: 89500 },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                product_id: { type: "integer", example: 1 },
                title: { type: "string", example: "Abbey Road" },
                artist: { type: "string", example: "The Beatles" },
                image_url: { type: "string" },
                quantity: { type: "integer", example: 2 },
                unit_price: { type: "number", example: 45000 },
                subtotal: { type: "number", example: 90000 },
              },
            },
          },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string" },
        },
      },
    },
  },
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Comprueba el estado del servidor",
        responses: {
          200: {
            description: "Servidor activo",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { status: { type: "string", example: "ok" } },
                },
              },
            },
          },
        },
      },
    },
    "/api/products": {
      get: {
        tags: ["Products"],
        summary: "Lista vinilos (array plano sin params, o paginado + filtros SQL con query params)",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50 } },
          { name: "q", in: "query", schema: { type: "string" }, description: "Búsqueda por título, artista, género o descripción" },
          { name: "condition", in: "query", schema: { type: "string", enum: ["vintage", "nuevo"] } },
          { name: "genre", in: "query", schema: { type: "string" } },
          { name: "in_stock", in: "query", schema: { type: "boolean" } },
          {
            name: "sort",
            in: "query",
            schema: {
              type: "string",
              enum: ["destacados", "precio-asc", "precio-desc", "anio-desc", "anio-asc"],
            },
          },
        ],
        responses: {
          200: {
            description: "Listado de productos o respuesta paginada",
            content: {
              "application/json": {
                schema: {
                  oneOf: [
                    { type: "array", items: { $ref: "#/components/schemas/Product" } },
                    { $ref: "#/components/schemas/PaginatedProductsResponse" },
                  ],
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Products"],
        summary: "Crea un nuevo vinilo (Administrador)",
        security: [{ AdminKeyAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProductInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Producto creado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Product" } } },
          },
          400: { description: "Datos inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Clave de administrador inválida o ausente" },
        },
      },
    },
    "/api/products/title": {
      get: {
        tags: ["Products"],
        summary: "Busca vinilos por título",
        parameters: [{ name: "title", in: "query", required: true, schema: { type: "string" }, example: "Abbey" }],
        responses: {
          200: {
            description: "Coincidencias por título",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Product" } } } },
          },
          400: { description: "Parámetro title faltante" },
        },
      },
    },
    "/api/products/artist": {
      get: {
        tags: ["Products"],
        summary: "Busca vinilos por artista",
        parameters: [{ name: "artist", in: "query", required: true, schema: { type: "string" }, example: "Beatles" }],
        responses: {
          200: {
            description: "Coincidencias por artista",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Product" } } } },
          },
          400: { description: "Parámetro artist faltante" },
        },
      },
    },
    "/api/products/genre": {
      get: {
        tags: ["Products"],
        summary: "Filtra vinilos por género musical",
        parameters: [{ name: "genre", in: "query", required: true, schema: { type: "string" }, example: "Rock" }],
        responses: {
          200: {
            description: "Coincidencias por género",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Product" } } } },
          },
          400: { description: "Parámetro genre faltante" },
        },
      },
    },
    "/api/products/{id}": {
      get: {
        tags: ["Products"],
        summary: "Obtiene el detalle de un vinilo por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: {
            description: "Detalle del vinilo",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Product" } } },
          },
          404: { description: "Producto no encontrado" },
        },
      },
      put: {
        tags: ["Products"],
        summary: "Actualiza un vinilo existente (Administrador)",
        security: [{ AdminKeyAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProductInput" },
            },
          },
        },
        responses: {
          200: {
            description: "Producto actualizado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Product" } } },
          },
          400: { description: "Datos inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Clave de administrador inválida o ausente" },
          404: { description: "Producto no encontrado" },
        },
      },
      delete: {
        tags: ["Products"],
        summary: "Elimina un vinilo (Administrador)",
        security: [{ AdminKeyAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Producto eliminado" },
          403: { description: "Clave de administrador inválida o ausente" },
          404: { description: "Producto no encontrado" },
        },
      },
    },
    "/api/coupons/validate": {
      post: {
        tags: ["Coupons"],
        summary: "Valida un cupón promocional en el servidor",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["code", "subtotal"],
                properties: {
                  code: { type: "string", example: "VINILO10" },
                  subtotal: { type: "number", example: 90000 },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Cupón válido con monto de descuento calculado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/CouponValidateResponse" } } },
          },
          400: { description: "Cupón vencido, agotado, inactivo o por debajo del mínimo" },
          404: { description: "Cupón inexistente" },
        },
      },
    },
    "/api/orders": {
      get: {
        tags: ["Orders"],
        summary: "Lista el historial de compras de un cliente por email",
        parameters: [
          {
            name: "email",
            in: "query",
            required: true,
            schema: { type: "string", format: "email" },
            example: "sofia@ejemplo.com",
          },
        ],
        responses: {
          200: {
            description: "Listado de órdenes del cliente con detalle de ítems",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/OrderDetail" } },
              },
            },
          },
          400: { description: "Parámetro email ausente" },
        },
      },
      post: {
        tags: ["Orders"],
        summary: "Registra una compra transaccional, valida cupón/stock y descuenta inventario",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateOrderRequest" },
            },
          },
        },
        responses: {
          201: {
            description: "Compra registrada exitosamente",
            content: { "application/json": { schema: { $ref: "#/components/schemas/CreateOrderResponse" } } },
          },
          400: { description: "Datos inválidos, cupón inválido o stock insuficiente" },
          404: { description: "Producto o cupón inexistente" },
        },
      },
    },
    "/api/orders/{code}": {
      get: {
        tags: ["Orders"],
        summary: "Consulta una orden puntual por su código (#VIT-XXXXXX)",
        parameters: [
          {
            name: "code",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "VIT-482910",
          },
        ],
        responses: {
          200: {
            description: "Detalle completo de la orden con precios históricos",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderDetail" },
              },
            },
          },
          404: { description: "Orden no encontrada" },
        },
      },
    },
  },
};
