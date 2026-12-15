# Incidencias y correcciones de integración — La Vitrola

**Fecha:** 13/12/2026  
**Rama evaluada:** `feat/carrito-checkout-integracion-api`  
**Estado:** Resuelto

---

## 1. Incidencia detectada: el arco de portada mostraba solo 3 discos en lugar de 5 al conectar el backend

### Descripción
Al levantar el proyecto completo (backend con SQLite + frontend en Vite) desde una base de datos limpia con `npm run seed`, el arco principal de la página de inicio (`HomePage`) mostraba únicamente **3 discos** en lugar de los **5** previstos en el diseño. Además, la base de datos cargaba **8 vinilos**, frente a los **15** presentes en el catálogo de respaldo del frontend.

### Pasos para reproducir (antes de la corrección)
1. En `backend/`, ejecutar `npm run seed` y `npm run dev`.
2. En `frontend/`, ejecutar `npm install` y `npm run dev`.
3. Abrir `http://localhost:5173`.

### Causa raíz
1. **Diferencia entre el seed del backend y el catálogo de referencia del frontend:**
   - `frontend/src/data/initialProducts.js` define **15 vinilos**, de los cuales **5** tienen `enArco: true`: *Off the Wall*, *After Hours*, *Thriller (Edición 1982)*, *Hit Me Hard and Soft* y *ARIRANG*.
   - `backend/src/db/seed.js` cargaba solo **8 vinilos** (3 clásicos + 5 lanzamientos 2026), y de los 5 marcados para el arco original únicamente incluía a *ARIRANG*.
   - La tabla `products` en `backend/src/db/database.js` no tiene una columna `enArco` (solo `featured`).
2. **Normalización en `frontend/src/services/api.js`:**
   - Se asignaba `enArco: Boolean(raw.enArco ?? ref?.enArco ?? index < 5)`.
   - Como *Abbey Road* y *Clics Modernos* no estaban en `initialProducts.js`, tomaban `index < 5` → `true` (2 discos), y *ARIRANG* tomaba `ref.enArco` → `true` (1 disco). Los otros 5 heredaban `enArco: false`, quedando solo **3** marcados.
3. **Selección del arco en `frontend/src/pages/HomePage.jsx`:**
   - `arcProducts` devolvía `(marked.length > 0 ? marked : products).slice(0, 5)`, por lo que al haber 3 marcados no completaba los 2 espacios faltantes hasta llegar a 5.

---

## 2. Modificaciones aplicadas

### Resumen de archivos y líneas modificadas

| Archivo | Líneas | Tipo de cambio | Descripción |
| --- | --- | --- | --- |
| `frontend/src/services/api.js` | Línea **85** | Modificación | Quita el fallback `index < 5` en `enArco` dentro de `normalizeProduct`. |
| `frontend/src/pages/HomePage.jsx` | Líneas **57–67** *(antes 57–60)* | Modificación | Completa automáticamente `arcProducts` hasta 5 discos si hay menos de 5 con `enArco: true`. |
| `backend/src/db/seed.js` | Líneas **110–226** | Adición | Agrega los 9 vinilos restantes de `initialProducts.js` al arreglo `sampleVinyls` (17 en total). |

---

### A. `frontend/src/services/api.js` — Línea 85

En la función `normalizeProduct`, se modificó la línea **85**:

**Antes (línea 85):**
```js
    enArco: Boolean(raw.enArco ?? ref?.enArco ?? index < 5),
```

**Después (línea 85):**
```js
    enArco: Boolean(raw.enArco ?? ref?.enArco ?? false),
```

- **Motivo:** evitar que productos sin referencia editorial desplacen de forma implícita a los 5 discos curados del arco solo por su posición (`index < 5`) en la respuesta de la base de datos.

---

### B. `frontend/src/pages/HomePage.jsx` — Líneas 57 a 67

En el cálculo de `arcProducts` dentro de `HomePage`, se reemplazaron las líneas **57–60** por las líneas **57–67**:

**Antes (líneas 57–60):**
```js
  const arcProducts = useMemo(() => {
    const marked = products.filter((p) => p.enArco);
    return (marked.length > 0 ? marked : products).slice(0, 5);
  }, [products]);
```

**Después (líneas 57–67):**
```js
  const arcProducts = useMemo(() => {
    const marked = products.filter((p) => p.enArco);
    if (marked.length >= 5) return marked.slice(0, 5);

    const markedIds = new Set(marked.map((p) => p.id));
    const remaining = products
      .filter((p) => !markedIds.has(p.id))
      .sort((a, b) => Number(b.destacado) - Number(a.destacado));

    return [...marked, ...remaining].slice(0, 5);
  }, [products]);
```

- **Motivo:** garantizar que el arco de la portada muestre siempre **5 discos** (priorizando los marcados como `destacado` para rellenar), incluso si la base de datos tiene menos de 5 productos marcados con `enArco: true`.

---

### C. `backend/src/db/seed.js` — Líneas 110 a 226

Dentro del arreglo `sampleVinyls` (a continuación de los 8 vinilos ya existentes en las líneas 4–109), se agregaron **9 registros nuevos** entre las líneas **110 y 226** (llevando el total a **17 vinilos** en el seed):

| Líneas | Vinilo | Artista | Condición | `featured` | Imagen |
| --- | --- | --- | --- | --- | --- |
| **110–122** | *Off the Wall* | Michael Jackson | `vintage` | `1` | `/imagenes/PRODUCTOS/OFF THE WALL_MICHAEL JACKSON.jpg` |
| **123–135** | *After Hours* | The Weeknd | `nuevo` | `1` | `/imagenes/PRODUCTOS/AFTER HOURS_THE_WEEKND.jpg` |
| **136–148** | *Thriller (Edición 1982)* | Michael Jackson | `vintage` | `1` | `/imagenes/PRODUCTOS/THRILLER1982_MICHAEL_JACKSON.jpg` |
| **149–161** | *Hit Me Hard and Soft* | Billie Eilish | `nuevo` | `1` | `/imagenes/PRODUCTOS/HIT ME HARD AND SOFT_BILLIE_EILISH.jpg` |
| **162–174** | *Starboy* | The Weeknd | `nuevo` | `0` | `/imagenes/PRODUCTOS/STARBOY_THE_WEEKND.jpg` |
| **175–187** | *Espresso (Single Edition)* | Sabrina Carpenter | `nuevo` | `0` | `/imagenes/PRODUCTOS/ESPRESSO_SABRINA CARPENTER.jpg` |
| **188–200** | *Almendra* | Almendra (Luis Alberto Spinetta) | `vintage` | `0` | `/imagenes/PRODUCTOS/ALMENDRA_Spinetta.jpg` |
| **201–213** | *Signos* | Soda Stereo | `vintage` | `0` | `/imagenes/PRODUCTOS/SIGNOS_Soda_Stereo.jpg` |
| **214–226** | *Back in Black* | AC/DC | `vintage` | `0` | `/imagenes/PRODUCTOS/Back In Black_AC_DC.jpeg` |

- **Motivo:** lograr paridad completa entre el catálogo de SQLite y las 15 portadas locales del frontend (incluyendo los 5 discos pensados para el arco de portada), conservando la idempotencia del script (no duplica registros existentes por `title` y `artist`).

---

## 3. Verificación realizada

- Ejecución de `node src/db/seed.js` en `backend/`:
  - Primera ejecución sobre la base con 8 vinilos: insertó los 9 faltantes (`Seed complete: 9 new vinyls inserted, 0 covers updated (17 total in seed).`).
  - El script continúa siendo idempotente y no genera duplicados al re-ejecutarse.
- Compilación de producción del frontend (`npm run build` en `frontend/`): finalizada correctamente sin errores.

---

## 4. Qué debe hacer el resto del equipo al bajar estos cambios

Una vez integrados estos cambios mediante Pull Request, cada integrante solo necesita actualizar su base de datos local ejecutando una vez:

```bash
cd backend
npm run seed
```

Al recargar `http://localhost:5173`, el arco de portada mostrará los **5 vinilos** completos con sus portadas locales y el catálogo reflejará los **17 vinilos** cargados desde SQLite.
