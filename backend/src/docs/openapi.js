const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "La Vitrola — API REST",
    version: "1.0.0",
    description:
      "Documentación interactiva de la API REST de **La Vitrola** (tienda virtual de discos de vinilo). Permite consultar y filtrar el catálogo, registrar compras transaccionales con descuento de stock en SQLite y administrar productos mediante clave `x-admin-key`.",
  },
  servers: [
    {
      url: "http://localhost:3001",
      description: "Servidor local de desarrollo",
    },
  ],
  tags: [
    { name: "Salud", description: "Verificación de estado del servidor" },
    { name: "Productos", description: "Consultas públicas y filtros del catálogo de vinilos" },
    { name: "Administración", description: "CRUD de vinilos protegido con header x-admin-key" },
    { name: "Compras", description: "Registro de órdenes y actualización transaccional de stock" },
  ],
  components: {
    securitySchemes: {
      AdminKeyAuth: {
        type: "apiKey",
        in: "header",
        name: "x-admin-key",
        description: "Clave de administrador configurada en ADMIN_KEY dentro de backend/.env",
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
          image_url: {
            type: "string",
            example: "/imagenes/PRODUCTOS/OFF THE WALL_MICHAEL JACKSON.jpg",
          },
        },
      },
      ProductInput: {
        type: "object",
        required: [
          "title",
          "artist",
          "description",
          "condition",
          "genre_music",
          "year",
          "price",
          "stock",
        ],
        properties: {
          title: { type: "string", example: "Rumours" },
          artist: { type: "string", example: "Fleetwood Mac" },
          description: { type: "string", example: "Edición remasterizada en vinilo de 180g." },
          condition: { type: "string", enum: ["vintage", "nuevo"], example: "vintage" },
          genre_music: { type: "string", example: "Rock" },
          year: { type: "integer", example: 1977 },
          featured: { type: "boolean", default: false, example: true },
          price: { type: "number", minimum: 0, example: 85000 },
          stock: { type: "integer", minimum: 0, example: 4 },
          image_url: { type: "string", default: "", example: "" },
        },
      },
      ProductUpdateInput: {
        type: "object",
        properties: {
          title: { type: "string", example: "Rumours (Deluxe)" },
          artist: { type: "string", example: "Fleetwood Mac" },
          description: { type: "string", example: "Edición aniversario remasterizada." },
          condition: { type: "string", enum: ["vintage", "nuevo"], example: "vintage" },
          genre_music: { type: "string", example: "Rock" },
          year: { type: "integer", example: 1977 },
          featured: { type: "boolean", example: true },
          price: { type: "number", minimum: 0, example: 89000 },
          stock: { type: "integer", minimum: 0, example: 6 },
          image_url: { type: "string", example: "" },
        },
      },
      OrderItemInput: {
        type: "object",
        required: ["productId", "quantity"],
        properties: {
          productId: {
            type: "integer",
            description: "También acepta product_id o id",
            example: 1,
          },
          quantity: { type: "integer", minimum: 1, example: 1 },
        },
      },
      OrderInput: {
        type: "object",
        required: [
          "customer",
          "email",
          "shipping_method",
          "address",
          "payment_method",
          "items",
        ],
        properties: {
          customer: { type: "string", example: "Sofía Martínez" },
          email: { type: "string", format: "email", example: "sofia@example.com" },
          shipping_method: { type: "string", example: "Envío a domicilio" },
          address: { type: "string", example: "Av. Corrientes 1234, CABA" },
          payment_method: { type: "string", example: "Transferencia" },
          discount: { type: "number", minimum: 0, default: 0, example: 4500 },
          shipping_cost: { type: "number", minimum: 0, default: 0, example: 8500 },
          items: {
            type: "array",
            minItems: 1,
            items: { $ref: "#/components/schemas/OrderItemInput" },
          },
        },
      },
      OrderResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Compra registrada exitosamente" },
          order_id: { type: "integer", example: 1 },
          code: { type: "string", example: "VIT-A1B2C3" },
          total: { type: "number", example: 49000 },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Producto no encontrado" },
          error: { type: "string" },
        },
      },
    },
  },
  paths: {
    "/api/health": {
      get: {
        tags: ["Salud"],
        summary: "Verificar estado del servidor",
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
        tags: ["Productos"],
        summary: "Listar todos los vinilos",
        responses: {
          200: {
            description: "Listado completo del catálogo",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Product" },
                },
              },
            },
          },
          500: {
            description: "Error interno del servidor",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      post: {
        tags: ["Administración"],
        summary: "Crear un nuevo vinilo (requiere x-admin-key)",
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
            description: "Vinilo creado correctamente",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Product" },
              },
            },
          },
          400: {
            description: "Datos obligatorios faltantes o inválidos",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Clave de administrador inválida o ausente",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/products/title": {
      get: {
        tags: ["Productos"],
        summary: "Buscar vinilos por título",
        parameters: [
          {
            name: "title",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "Abbey",
          },
        ],
        responses: {
          200: {
            description: "Vinilos coincidentes",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Product" },
                },
              },
            },
          },
          400: {
            description: "Falta el parámetro title",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/products/artist": {
      get: {
        tags: ["Productos"],
        summary: "Filtrar vinilos por artista",
        parameters: [
          {
            name: "artist",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "Beatles",
          },
        ],
        responses: {
          200: {
            description: "Vinilos del artista",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Product" },
                },
              },
            },
          },
          400: {
            description: "Falta el parámetro artist",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/products/genre": {
      get: {
        tags: ["Productos"],
        summary: "Filtrar vinilos por género musical",
        parameters: [
          {
            name: "genre",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "Rock",
          },
        ],
        responses: {
          200: {
            description: "Vinilos del género indicado",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Product" },
                },
              },
            },
          },
          400: {
            description: "Falta el parámetro genre",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/products/{id}": {
      get: {
        tags: ["Productos"],
        summary: "Obtener detalle de un vinilo por ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            example: 1,
          },
        ],
        responses: {
          200: {
            description: "Detalle del vinilo",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Product" },
              },
            },
          },
          404: {
            description: "Producto no encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      put: {
        tags: ["Administración"],
        summary: "Actualizar un vinilo existente (requiere x-admin-key)",
        security: [{ AdminKeyAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            example: 1,
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProductUpdateInput" },
            },
          },
        },
        responses: {
          200: {
            description: "Vinilo actualizado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Product" },
              },
            },
          },
          400: {
            description: "Valores inválidos en el payload",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Clave de administrador inválida o ausente",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Producto no encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Administración"],
        summary: "Eliminar un vinilo (requiere x-admin-key)",
        security: [{ AdminKeyAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            example: 1,
          },
        ],
        responses: {
          200: {
            description: "Producto eliminado correctamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Producto eliminado correctamente" },
                    id: { type: "integer", example: 1 },
                  },
                },
              },
            },
          },
          400: {
            description: "El vinilo tiene compras asociadas y no puede eliminarse",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Clave de administrador inválida o ausente",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Producto no encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/orders": {
      post: {
        tags: ["Compras"],
        summary: "Registrar una compra y descontar stock en transacción",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/OrderInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Compra registrada y stock descontado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderResponse" },
              },
            },
          },
          400: {
            description: "Datos obligatorios faltantes, cantidad inválida o stock insuficiente",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Algún productId indicado no existe",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
  },
};

export default openapiSpec;

