# Mejora 1 — Imprimir / descargar comprobante en PDF (`@media print`)

**Fecha:** 13/12/2026  
**Rama sugerida:** `feat/comprobante-pdf`  
**Alcance:** Frontend (`CheckoutPage`)

---

## 1. Objetivo
Permitir que el usuario imprima o descargue como PDF el comprobante final de compra (`/checkout`, paso **5. Comprobante**) con un diseño limpio tipo recibo, ocultando los elementos de navegación y controles de interfaz que no corresponden a un documento impreso.

---

## 2. Cambios realizados

| Archivo | Tipo | Descripción |
| --- | --- | --- |
| `frontend/src/pages/CheckoutPage.jsx` | Modificación | Importa `receipt-print.css`, agrega encabezado de marca y pie de constancia exclusivos para impresión dentro de `.receipt-card`, e incorpora el botón **Imprimir / Descargar PDF** (`window.print()`) en `.receipt-actions`. |
| `frontend/src/styles/receipt-print.css` | Nuevo | Define reglas `@page` (A4, margen `14mm`) y `@media print` para ocultar navbar, footer, barra de pasos, breadcrumbs, toasts y botones de acción, y formatear `.receipt-card` en fondo blanco de alto contraste. |

### Detalle de implementación
- **Botón de acción:** en `CheckoutPage.jsx`, dentro de `.receipt-actions`, se agregó un botón con ícono de impresora que ejecuta `window.print()` (sin librerías externas).
- **Encabezado y pie de recibo:** `.receipt-print-brand` (con `/imagenes/Logo.png` y la leyenda *"Comprobante de compra · Tienda virtual de vinilos"*) y `.receipt-print-footer` permanecen ocultos en pantalla (`display: none`) y se muestran únicamente al imprimir o exportar a PDF.
- **Textos más limpios en el recibo:** se simplificó el subtítulo a *"Gracias, [cliente]. Registramos tu pedido."* y se evitó repetir el plazo de 10 minutos dentro del campo *Método de pago* (dejando la aclaración completa solo en el aviso de transferencia).
- **Formato limpio:** en `@media print` se ocultan `header`, `nav`, `footer`, `.page-header`, `.steps-bar`, `.receipt-actions` y `.toast-container`, se eliminan sombras y bordes redondeados de `.receipt-card` y se preservan las columnas de `.receipt-details-grid` y la barra de total.

---

## 3. Pruebas y verificaciones realizadas

1. **Compilación de producción (`npm run build` en `frontend/`):**
   - Verificado que Vite empaqueta correctamente `CheckoutPage.jsx` y `receipt-print.css` sin errores ni advertencias (`66 modules transformed`).
2. **Flujo completo de compra y vista previa de impresión:**
   - Se completó una compra en `/checkout` (Envío → Pago → Confirmar → Comprobante).
   - Se verificó la visibilidad del botón **Imprimir / Descargar PDF** en el ticket final junto a *Volver al catálogo* e *Ir al inicio*.
   - Al accionar el botón y abrir la vista previa de impresión / *Guardar como PDF*:
     - No aparecen navbar, footer, pasos del checkout, toasts ni botones.
     - Aparecen correctamente el logo y encabezado de La Vitrola, número de orden (`#VIT-XXXXXX`), fecha, datos de envío/pago, detalle de vinilos, descuentos/envío, total abonado y pie de constancia.

