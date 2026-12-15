# Mejora 2 — Adelanto de audio (30s) y enlaces a Spotify / YouTube en la ficha del vinilo

**Fecha:** 13/12/2026  
**Rama sugerida:** `feat/audio-ficha-vinilo`  
**Alcance:** Frontend (`/producto/:id`) + consistencia de catálogo (`seed.js` / `initialProducts.js`)

---

## 1. Objetivo
Incorporar en la vista de detalle de cada vinilo (`/producto/:id`) un módulo interactivo para que el comprador pueda escuchar un **adelanto de audio de 30 segundos** antes de comprar y acceder directamente al álbum en **Spotify** y **YouTube**, asegurando además que todos los discos del catálogo cuenten con portada local rápida, ficha técnica y lista de canciones completa.

---

## 2. Cambios realizados

| Archivo | Tipo | Descripción |
| --- | --- | --- |
| `frontend/src/components/AudioPreviewCard.jsx` | Nuevo | Componente de escucha con reproductor HTML5 `<audio controls>` para adelanto de 30s (vía `audio_preview_url` o consulta automática a iTunes Search API filtrando versiones instrumentales/covers) y botones externos a Spotify y YouTube. |
| `frontend/src/styles/audio-preview.css` | Nuevo | Estilos del bloque `.detail-listen-card`, reproductor y botones de Spotify/YouTube integrados con la paleta de La Vitrola. |
| `frontend/src/pages/ProductDetailPage.jsx` | Modificación | Inserta `<AudioPreviewCard product={product} />` debajo de la barra de compra en `/producto/:id`. |
| `frontend/src/services/api.js` | Modificación | Expone `audio_preview_url`, `spotify_url` y `youtube_url` en `normalizeProduct` (con generación automática de enlaces de búsqueda por artista y álbum para cualquier disco nuevo) y normaliza tildes en `findEditorialReference` (`Charly Garcia` ↔ `Charly García`). |
| `frontend/src/data/initialProducts.js` | Modificación | Completa las 6 pistas de *Espresso (Single Edition)* y suma las fichas editoriales completas (sello, formato, descripción y lista de canciones) de *Abbey Road* (17 pistas) y *Clics Modernos* (9 pistas). |
| `frontend/public/imagenes/PRODUCTOS/ABBEY_ROAD_The_Beatles.jpg` | Nuevo | Portada local de *Abbey Road* para carga instantánea sin redirecciones externas lentas. |
| `frontend/public/imagenes/PRODUCTOS/CLICS_MODERNOS_Charly_Garcia.jpg` | Nuevo | Portada local de *Clics Modernos* para carga instantánea. |
| `backend/src/db/seed.js` | Modificación | Actualiza descripciones en español y rutas de portadas locales para *Abbey Road*, *The Dark Side of the Moon* y *Clics Modernos*, actualizando también `description` en registros existentes de forma idempotente. |

### Detalle de implementación
- **Filtro de adelantos vocales:** `AudioPreviewCard.jsx` aplica una expresión regular (`NON_VOCAL_PATTERN`) para descartar versiones instrumentales, *On Vacation*, karaoke, piano covers o tributos, priorizando la versión vocal original del artista.
- **Limpieza de estado al navegar:** al cambiar entre discos (por ejemplo desde *"También te puede interesar"*), el reproductor pausa automáticamente el audio anterior y cancela peticiones pendientes mediante `AbortController`.
- **Respaldo silencioso:** si un disco no tiene adelanto disponible o no hay acceso externo, los botones de **Escuchar en Spotify** y **Escuchar en YouTube** permanecen siempre operativos.

---

## 3. Pruebas y verificaciones realizadas

1. **Verificación de adelantos vocales de 30s (consulta a iTunes Search API con la lógica de filtrado):**
   - *Sabrina Carpenter — Espresso:* resuelve `Sabrina Carpenter - Espresso [Short n' Sweet]` (versión vocal original, descartando `Espresso (On Vacation Version)` instrumental).
   - *The Beatles — Abbey Road:* resuelve `The Beatles - Come Together [Abbey Road (Remastered)]`.
   - *Charly García — Clics Modernos:* resuelve `Charly Garcia - Nos Siguen Pegando Abajo [El Álbum]`.
2. **Revisión de fichas, portadas y tracklists en `/producto/:id`:**
   - *Espresso (Single Edition):* muestra las 6 pistas del EP (Lado A y Lado B) y reproduce adelanto vocal.
   - *Abbey Road:* carga portada local al instante, muestra sello *Apple Records*, descripción en español y 17 pistas.
   - *Clics Modernos:* carga portada local al instante, muestra sello *SG Discos / Interdisc*, descripción en español, 9 pistas y adelanto de 30s.
3. **Actualización de base de datos (`node src/db/seed.js`):**
   - Verificado que el seed actualiza portadas/descripciones sin duplicar registros (17 vinilos en catálogo).
4. **Compilación de producción (`npm run build` en `frontend/`):**
   - Compiló sin errores (`66 modules transformed`).

