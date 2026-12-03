# 🎵 La Vitrola — Tienda Virtual de Vinilos

> Trabajo Final Integrador — Aplicación web full stack que simula el funcionamiento de una tienda virtual especializada en **vinilos vintage y nuevos**, con precios de referencia del mercado argentino (ARS).

---

## 1. Datos del equipo

* **Nombre del proyecto / tienda:** La Vitrola
* **Rubro:** Tienda virtual de discos de vinilo (ediciones vintage y lanzamientos nuevos)
* **Datos de contacto del grupo:** `[Completar email / repositorio / canal de contacto]`

| Integrante (Nombre y Apellido) | Rol principal | Contacto / GitHub |
| :--- | :--- | :--- |
| `[Nombre y Apellido 1]` | `[Ej. Diseño UI y Frontend]` | `[contacto / @usuario]` |
| `[Nombre y Apellido 2]` | `[Ej. Componentes y Lógica Frontend]` | `[contacto / @usuario]` |
| `[Nombre y Apellido 3]` | `[Ej. Backend y API REST]` | `[contacto / @usuario]` |
| `[Nombre y Apellido 4]` | `[Ej. Base de Datos e Integración]` | `[contacto / @usuario]` |

---

## 2. Descripción y alcance

### Descripción general
**La Vitrola** es una tienda virtual de estética editorial y cálida inspirada en la cultura analógica del vinilo. Permite explorar un catálogo de **15 discos reales** (6 ediciones *Vintage* y 9 lanzamientos *Nuevos*), consultar su ficha técnica y lista de canciones por lado, filtrar por género, artista o condición, gestionar un carrito de compras con control estricto de stock y completar un proceso de compra por pasos (envío, pago, confirmación y comprobante) con actualización automática de stock.

### Objetivo de la aplicación
Desarrollar una aplicación web integral que conecte frontend, backend y base de datos relacional para simular el flujo completo de una compra en línea, aplicando buenas prácticas de diseño de interfaz, arquitectura modular, API REST y persistencia de datos.

### Funcionalidades obligatorias
* **Catálogo de productos:**
  * Visualización organizada de los 15 vinilos con portadas reales.
  * Consulta de nombre, artista, descripción, condición (*Vintage* / *Nuevo*), género, año, sello, formato, precio en ARS y stock disponible.
* **Detalle de producto (página separada):**
  * Escenario editorial abierto con portada ampliada y vinilo saliendo del empaque.
  * Ficha técnica completa (`<dl>`), **lista oficial de canciones por lado** (`Lado A`, `Lado B`, etc.), selector de cantidad respetando el stock disponible y acción para añadir al carrito.
* **Carrito de compras (página separada):**
  * Agregar productos, incrementar/disminuir unidades y eliminar ítems (o vaciar el carrito).
  * Cálculo automático de subtotal por producto, cantidad total de discos y total general.
  * Validación estricta para impedir agregar cantidades superiores al stock disponible (con aviso visual al alcanzar el tope).
* **Confirmación de compra (página separada):**
  * Flujo guiado en pasos (`Carrito → Envío → Pago → Confirmar → Comprobante`) con resumen lateral actualizado en vivo.
  * Registro del pedido y actualización automática del stock de los vinilos comprados.

### Funcionalidades adicionales implementadas
* Búsqueda de vinilos por artista, álbum, sello o género desde el navbar y desde el catálogo (con `debounce`).
* Filtros por condición (**Vintage** / **Nuevo**), **género musical** y ordenamiento por precio o año.
* Portadas reales de los 15 vinilos + 3 portadas ilustradas propias para las fortalezas de la tienda.
* Lista de canciones completa por lado (1LP, 2xLP y single 7") en cada disco.
* Diseño *responsive* con Bootstrap 5.3 + mejoras de accesibilidad (`aria-current`, `aria-pressed`, `prefers-reduced-motion`).
* Elección de medio de envío (domicilio con envío gratis desde \$150.000, Express 24 h o retiro en disquería) y método de pago (tarjeta en 1 o 3 cuotas sin interés, o transferencia bancaria con 10% OFF y aviso de plazo de 10 minutos para enviar el comprobante).
* Comprobante visual de compra estilo ticket de disquería con número de orden (`#LV-000X`).

---

## 3. Identidad visual y diseño (Frontend)

### Paleta de colores

| Nombre | HEX | RGB | Rol semántico en la interfaz |
| :--- | :--- | :--- | :--- |
| **Pearl Beige** | `#F3E6BD` | `243, 230, 189` | Fondos destacados (Hero, batea, detalle) y texto inverso sobre oscuro |
| **Pearl Cream / Paper** | `#FAF3DF` / `#FDF9EE` | `250, 243, 223` | Fondo general de página y superficies de tarjetas |
| **Golden Apricot** | `#D8973C` | `216, 151, 60` | Acciones de acento (`.btn-accent`), badges *Vintage*, botón carrito |
| **Cotton Candy** | `#FD9BB7` | `253, 155, 183` | Badges *Nuevo*, descuentos y acentos modernos |
| **Brown Red** | `#AD2831` | `173, 40, 49` | Botones principales (`.btn-primary`), precios destacados, pill activo |
| **Black Cherry** | `#640D14` | `100, 13, 20` | Tipografía principal, navbar superior traslúcido, disco del Hero, batea, resumen y footer |

### Tipografía (Editorial + Cultura Musical)
* **Títulos / Marca (`--font-display`):** `Syne` (700/800) — geométrica, ancha y expresiva, con fuerte identidad de cultura musical.
* **Acento editorial (`--font-editorial`):** `Fraunces` (600/700 e *italic*) — serif contemporánea para el título protagonista del álbum en el detalle y el subtítulo del Hero.
* **Cuerpo / UI (`--font-body`):** `Outfit` (400–700) — moderna y de alta legibilidad.
* **Datos técnicos / Etiquetas (`--font-mono`):** `Space Mono` (400/700) — numeración de pistas, años, sellos y badges.

### Componentes clave de interfaz implementados
* **Navbar traslúcido en dos niveles (`glassmorphism`):** nivel superior en `Black Cherry` traslúcido con buscador en píldora, logo oficial (`imágenes/Logo.png`) centrado y botón **Carrito** en `Golden Apricot` con contador en vivo; nivel inferior en `Pearl Beige` traslúcido con `Inicio`, `Catálogo` y `La Tienda` (activo en píldora `Brown Red`). Colapsable en móvil con Bootstrap 5.3.
* **Favicon:** logo oficial vinculado en el `<head>` de las 5 páginas.
* **Hero Section (`index.html`):** ajustado a pantalla completa (`100dvh`), pastilla *"Nueva selección semanal"*, arco interactivo de 5 portadas reales con título integrado al pasar el cursor y disco de vinilo gigante 100% concéntrico con CTA *"Explorar destacados ↓"*.
* **Sección "Catálogo destacado" (`index.html`):** ajustada a pantalla completa, carrusel horizontal de 5 productos con flechas laterales, indicadores numerados (`1`–`4`) y tarjeta de cierre *"Ver catálogo completo →"* al final del recorrido.
* **Tarjeta de vinilo (`.vinyl-card`):** portada cuadrada con el **disco de vinilo asomando por el borde derecho** (diferenciado por clase de edición `edition-*` y animado en hover), etiqueta *Vintage* / *Nuevo*, género, año, stock, precio y botones *Ver detalle* y *Añadir*.
* **Sección "Sobre La Vitrola — Clásicos de ayer y sonidos de hoy" (`#la-tienda`):** diseñada como una **batea física de disquería** en 3 compartimentos con portadas editoriales propias en `imágenes/fortalezas/` (*Envíos Seguros*, *Calidad Garantizada* y *Stock en Tiempo Real*).

---

## 4. Estructura de páginas y archivos del proyecto

### Páginas del Frontend (arquitectura multipágina lista para React Router)

| Página (HTML inicial) | Ruta futura (React) | Propósito principal |
| :--- | :--- | :--- |
| `index.html` | `/` | **Inicio:** Hero con arco de 5 portadas y disco gigante, carrusel **"Catálogo destacado"** (5 vinilos + cierre al catálogo) y batea de fortalezas **Sobre La Vitrola**. |
| `catalogo.html` | `/catalogo` | **Catálogo:** grilla responsive de los 15 vinilos con barra de filtros por **condición (Todos / Vintage / Nuevos)**, **artista o álbum**, **género musical** y **ordenamiento** (destacados, precio, año). |
| `producto.html` | `/producto/:id` | **Detalle de producto:** escenario editorial con portada y vinilo saliendo, barra de compra en `Black Cherry`, dossier inferior con **Ficha técnica** (`<dl>`) + **Lista de canciones por lado** y sección *"También te puede interesar"*. |
| `carrito.html` | `/carrito` | **Carrito de compras:** listado de discos seleccionados con miniatura y vinilo, controles `- / +` con tope de stock, subtotales, eliminación y tarjeta de resumen en `Black Cherry`. |
| `checkout.html` | `/checkout` | **Resumen y confirmación:** flujo guiado en pasos (`Carrito → Envío → Pago → Confirmar → Comprobante`) con elección de medio de envío, método de pago (tarjeta en cuotas o transferencia bancaria con 10% OFF y plazo de 10 minutos), resumen en vivo y comprobante con actualización de stock. |

### Estructura de carpetas actual (Prototipo Frontend)

```text
Proyecto final/
├── index.html
├── catalogo.html
├── producto.html
├── carrito.html
├── checkout.html
├── styles.css                # Hoja coordinadora (@import base → components → pages)
├── data.js                   # Catálogo de 15 vinilos reales (precios ARS + tracklists)
├── script.js                 # Lógica modular optimizada (estado, filtros, carrito, checkout)
├── README.md
├── css/
│   ├── base.css              # Variables :root (colores, fuentes, radios, espaciados) y base global
│   ├── components.css        # Botones, badges, navbar, tarjetas, carrusel, controles, footer, toasts
│   └── pages.css             # Hero, batea, catálogo, detalle editorial, carrito, checkout y responsive
└── imágenes/
    ├── Logo.png              # Logo oficial y favicon
    ├── fortalezas/           # 3 portadas SVG editoriales (envios-seguros, calidad-garantizada, stock-real)
    └── PRODUCTOS/            # 15 portadas reales de vinilos vintage y nuevos
```

---

## 5. Arquitectura técnica, tecnologías y buenas prácticas

### Stack tecnológico
* **Frontend — Etapa 1 (Completada):** HTML5 semántico, CSS3 modular, Bootstrap 5.3.3 (diseño responsive y navegación colapsable) y JavaScript (ES6+) puro.
* **Frontend — Etapa 2 (Próxima):** React (componentes reutilizables, Context/estado global del carrito y React Router).
* **Backend (Planificado):** Node.js + Express (API REST con validaciones de datos y control de stock).
* **Base de datos (Planificada):** SQLite (persistencia relacional).
* **Herramientas:** Visual Studio Code, Git/GitHub y Postman.

### Buenas prácticas aplicadas en el código
* **Separación estricta de estructura y estilos:** cero etiquetas `<style>` en HTML y cero atributos `style="..."` en línea tanto en HTML como en el DOM generado por JS.
* **CSS modular y mantenible:** división ordenada en `css/base.css` → `css/components.css` → `css/pages.css`, sin ningún `!important`.
* **Variables en `:root`:** colores por rol semántico, tipografías, radios de bordes, escala de espaciados repetidos (`--space-2xs` a `--space-2xl`) y transiciones centralizadas.
* **Clases nombradas por rol:** separación de clase base y modificadores funcionales (`.btn` + `.btn-primary` / `.btn-accent`, `.crate-pill-primary`, `.edition-*`) en lugar de nombres de color.
* **Bootstrap correctamente ubicado:** `<script>` de Bootstrap siempre al final del `<body>`, nunca en el `<head>`.
* **JavaScript optimizado:** `"use strict"`, caché en memoria + `Map` para evitar parseos repetidos de `localStorage`, formateadores `Intl` reutilizados, delegación única de eventos, `scroll` pasivo con `requestAnimationFrame` y `debounce` en búsqueda y `resize`.

### API REST planificada (Backend)
* `GET /api/productos` — Listar todos los vinilos disponibles (con filtros opcionales).
* `GET /api/productos/:id` — Obtener el detalle completo y tracklist de un vinilo.
* `POST /api/compras` — Validar stock, registrar la compra (envío, pago, descuento, total) y sus detalles, y descontar stock en una transacción.
* `GET /api/compras` *(opcional)* — Consultar historial de compras realizadas.

### Modelo de datos proyectado (SQLite)
* **`productos`:** `id`, `nombre`, `artista`, `descripcion`, `condicion` (`vintage` | `nuevo`), `genero`, `anio`, `sello`, `formato`, `precio`, `stock`, `destacado`, `imagen_url`.
* **`canciones`** *(o campo JSON `tracklist`)*: `id`, `producto_id` (FK → `productos.id`), `lado`, `numero`, `titulo`.
* **`compras`:** `id`, `codigo`, `fecha`, `cliente`, `email`, `medio_envio`, `direccion`, `metodo_pago`, `descuento`, `costo_envio`, `total`.
* **`detalle_compra`:** `id`, `compra_id` (FK → `compras.id`), `producto_id` (FK → `productos.id`), `cantidad`, `precio_unitario`.

---

## 6. Organización y distribución de tareas

### Etapas de desarrollo
1. **Fase 1 — Planificación y Diseño UI:** definición de identidad visual, estructura de pantallas y documentación inicial. *(Completada)*
2. **Fase 2 — Prototipo Frontend (HTML/CSS/JS + Bootstrap):** maquetación responsive de las 5 páginas, catálogo real de 15 vinilos, detalle editorial con tracklist, carrito con control de stock y checkout completo por pasos. *(Completada)*
3. **Fase 3 — Migración a React:** descomposición en componentes reutilizables, rutas y consumo de API. *(Pendiente)*
4. **Fase 4 — Backend y Base de Datos:** creación de tablas en SQLite, carga inicial de los 15 vinilos (seed) y endpoints en Express. *(Pendiente)*
5. **Fase 5 — Integración y Pruebas:** conexión frontend-backend, pruebas con Postman, validación de stock y entrega final. *(Pendiente)*

### Matriz de responsabilidades

| Área / Tarea | Responsable(s) | Estado |
| :--- | :--- | :--- |
| Diseño visual, paleta y maquetación responsive (HTML/CSS/Bootstrap) | `[Completar]` | Completado (Etapa 1) |
| Lógica de catálogo, filtros, detalle, carrito y checkout (JS) | `[Completar]` | Completado (Etapa 1) |
| Migración del frontend a React | `[Completar]` | Pendiente |
| Servidor Node.js, Express y validaciones API | `[Completar]` | Pendiente |
| Modelo relacional y scripts SQLite | `[Completar]` | Pendiente |
| Pruebas (Postman / flujo E2E) y documentación | `[Completar]` | En progreso |

---

## 7. Historial de cambios en la planificación

| Fecha | Cambio realizado | Motivo |
| :--- | :--- | :--- |
| `2026-12-02` | Creación del documento inicial de **La Vitrola**, paleta de colores y arquitectura de 5 páginas separadas. | Inicio de la planificación del Trabajo Final Integrador. |
| `2026-12-02` | Diseño de Hero con arco de portadas y disco gigante, tarjetas con vinilo asomando del envoltorio, carrusel de 5 destacados y ajuste responsive con Bootstrap 5.3. | Consolidación visual del prototipo en HTML/CSS/JS puro. |
| `2026-12-02` | Incorporación del logo oficial (`Logo.png`), navbar traslúcido en dos niveles, sección *Sobre La Vitrola* estilo batea de disquería con portadas de fortalezas propias y unificación de footer. | Refinamiento de identidad visual y limpieza de interfaz. |
| `2026-12-03` | Modularización del CSS en `css/base.css`, `css/components.css` y `css/pages.css`, renombrado de clases por rol y eliminación total de estilos en línea y `!important`. | Aplicación estricta de buenas prácticas de frontend. |
| `2026-12-03` | Carga completa de los 15 vinilos reales de `imágenes/PRODUCTOS/` con precios promedio actuales de Argentina (ARS), tracklists oficiales por lado y rediseño editorial de `producto.html` con tipografía `Syne` + `Fraunces` + `Outfit`. | Enriquecimiento del catálogo y personalidad visual del detalle. |
| `2026-12-03` | Optimización de `script.js` (caché en memoria, delegación de eventos, `debounce`, `scroll` pasivo), favicon en todas las páginas y checkout guiado por pasos (Envío, Pago con Tarjeta o Transferencia 10% OFF / plazo 10 min, Confirmación y Comprobante). | Cierre de la Etapa 1 (Prototipo Frontend completo). |
