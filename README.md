# Nube Lite · TiendaLite

> _Comprar se siente más ligero._

Mini e-commerce (catálogo, detalle, carrito y checkout simulado) hecho con **React 19 + TypeScript estricto + Vite**, sobre la API pública de [DummyJSON](https://dummyjson.com). Es la prueba técnica de Frontend Semi-Senior, con una marca propia dentro de la ficción: **Nube Lite**, con su mascota **Bruma** en 3D animado.

**Demo en vivo:** https://nube-lite-tienda.netlify.app (Netlify; `/api` y `/cdn` pasan por el proxy del propio sitio).

---

## 1. Instalar, ejecutar y probar

Requisitos: Node 22.12+ o 24 (lo exige Vitest; probado con Node 24) y npm 10+.

```bash
npm install
cp .env.example .env      # variables de entorno (no contienen secretos)
npm run dev               # http://localhost:5173
```

| Comando             | Qué hace                                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`       | Servidor de desarrollo con proxy `/api` y `/cdn`                                                                                                                                                       |
| `npm test`          | Pruebas unitarias (Vitest, 25): carrito, datos guardados corruptos e imágenes no permitidas, favoritos, búsqueda en español, revalidación del checkout, chat y un componente con Testing Library       |
| `npm run e2e`       | Pruebas E2E (Playwright, 9 escenarios en escritorio y móvil): compra completa con búsqueda, 404, redirecciones, foco, filtros rápidos, «Todo», pedido sin datos personales y responsive a 360/768/1280 |
| `npm run check`     | Tipos (incluye e2e y configuraciones), lint, formato y pruebas unitarias en un solo comando                                                                                                            |
| `npm run lint`      | ESLint (typescript-eslint en modo `strict`, reglas de hooks)                                                                                                                                           |
| `npm run format`    | Prettier                                                                                                                                                                                               |
| `npm run build`     | `tsc -b` + build de producción, sin warnings                                                                                                                                                           |
| `npm run preview`   | Sirve el build con el mismo proxy, cabeceras de seguridad y la CSP de producción                                                                                                                       |
| `npm run storybook` | Catálogo de componentes en http://localhost:6006, con selector de tema claro/oscuro                                                                                                                    |

### Atajos de revisión

En cualquier página, la tecla <kbd>?</kbd> (o el botón «Atajos de revisión» del pie) abre un panel que lleva directo a cada vista y estado que pide la prueba: catálogo, cargando, error con «Reintentar», lista vacía, filtros en la URL, detalle, 404, carrito con productos de ejemplo, checkout, checkout vacío (redirige), favoritos y modo oscuro. Los estados de carga y error se muestran con `?simular=carga|error`, solo en el catálogo.

### Variables de entorno (`.env.example`)

| Variable               | Dónde se usa  | Valor                                                                 |
| ---------------------- | ------------- | --------------------------------------------------------------------- |
| `VITE_API_BASE_URL`    | Navegador     | `/api`: siempre una ruta propia, nunca el dominio del proveedor       |
| `VITE_BRUMA_MODEL_URL` | Navegador     | `/bruma/bruma.glb` (si se deja vacío, se usa la ilustración de Bruma) |
| `API_UPSTREAM_URL`     | Solo servidor | A dónde reenvía el proxy `/api`                                       |
| `CDN_UPSTREAM_URL`     | Solo servidor | A dónde reenvía el proxy `/cdn` (imágenes)                            |

Las variables sin prefijo `VITE_` nunca llegan al bundle del navegador.

---

### Con Docker

```bash
docker compose up --build   # http://localhost:8080
```

Imagen en dos etapas: Node compila y **nginx** sirve el build. nginx también hace de «backend» falso: reenvía `/api` y `/cdn` al proveedor (los destinos son variables del servidor, nunca llegan al navegador), quita cookies y aplica las mismas cabeceras y CSP que producción.

### Despliegue en Netlify (el de la demo)

```bash
npm run build:netlify   # dist/ con _redirects (proxy de /api y /cdn) y _headers (CSP y cabeceras)
npx netlify-cli deploy --prod --no-build --dir dist
```

También sirve `netlify.toml` si se conecta el repositorio. En el sitio se desactivó la insignia de Netlify, porque inyecta un script en línea que la CSP bloquea (la consola debe quedar limpia).

### En un hosting por FTP (Apache + PHP)

```bash
npm run build:ftp   # dist/ con .htaccess y proxy.php
```

Se sube el contenido de `dist/` a la raíz del dominio o subdominio (por ejemplo con FileZilla). `proxy.php` hace de «backend»: reenvía `/api` y `/cdn` solo a una lista cerrada de rutas y métodos (no es un proxy abierto), sin cookies, con límite de tiempo y tamaño, y devuelve errores genéricos. `.htaccess` sirve la SPA y aplica la CSP y las cabeceras de seguridad. Requiere `mod_rewrite`, `mod_headers` y PHP 8.1+ con cURL.

### Bonus implementados

| Bonus           | Dónde                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Pruebas E2E     | `e2e/compra.spec.ts`: compra completa, 404, redirección, foco del panel y responsive, en escritorio y móvil            |
| Prefetch        | Al pasar el mouse o enfocar una tarjeta se precarga el detalle                                                         |
| Lista de deseos | Corazón en tarjeta y detalle, página `/favoritos`, persistida y validada al leerla                                     |
| Modo oscuro     | Tokens de marca redefinidos bajo `.dark`; respeta `prefers-color-scheme`, recuerda la elección y no parpadea al cargar |
| Storybook       | Tarjeta, estados del catálogo, paginación, selector de cantidad, favoritos y Bruma, en tema claro y oscuro             |
| Docker          | `Dockerfile` + `docker-compose.yml` con nginx como proxy                                                               |

## 2. Stack y por qué

| Pieza             | Elección                                                              | Por qué                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build             | **Vite 8**                                                            | Arranque instantáneo, proxy de desarrollo integrado y code splitting.                                                                                                                                                                                                                                                                       |
| Lenguaje          | **TypeScript 6** con `strict` y `noUncheckedIndexedAccess`, sin `any` | Se usa TS 6 y no 7 porque `typescript-eslint` aún no soporta TS 7 y la prueba exige ESLint.                                                                                                                                                                                                                                                 |
| Rutas             | **React Router 7** (data router con `lazy`)                           | Rutas reales con URL compartible; cada página que no es el catálogo se carga bajo demanda.                                                                                                                                                                                                                                                  |
| Datos remotos     | **TanStack Query 5**                                                  | Caché por clave, `AbortSignal` para cancelar búsquedas viejas, reintentos, `keepPreviousData` al paginar y prefetch al pasar el mouse.                                                                                                                                                                                                      |
| Estado global     | **Zustand + `persist`**                                               | El carrito es estado de cliente, no de servidor. Zustand es mínimo, tipado, sin providers y con persistencia en `localStorage` en una línea. La lógica vive en **funciones puras** (`cartLogic.ts`) que se prueban sin React. Context + useReducer obligaba a escribir más código para lo mismo, y Redux Toolkit sobraba para este alcance. |
| Formularios       | **React Hook Form + Zod**                                             | Validación por campo con mensajes en español. El mismo esquema valida y tipa (`z.infer`).                                                                                                                                                                                                                                                   |
| Validación de API | **Zod**                                                               | No se confía en datos externos: cada respuesta se valida antes de llegar a la UI.                                                                                                                                                                                                                                                           |
| Estilos           | **Tailwind CSS 4** con tokens de marca en `@theme`                    | Colores y tipografías del manual Nube Lite. Mobile-first.                                                                                                                                                                                                                                                                                   |
| Animación         | **Motion** (resortes) + CSS keyframes                                 | Microinteracciones con resorte, vuelo del producto al carrito y `layout` animations. Respeta `prefers-reduced-motion`.                                                                                                                                                                                                                      |
| Avisos            | **Sonner**                                                            | Toasts accesibles con acción («Ver tu nube»).                                                                                                                                                                                                                                                                                               |
| 3D                | **`<model-viewer>`** de Google                                        | Muestra el GLB animado de Bruma con una sola etiqueta, en un chunk aparte y diferido.                                                                                                                                                                                                                                                       |
| Pruebas           | **Vitest + Testing Library**, **Playwright**                          | Unitarias para la lógica y E2E para el flujo completo y el responsive.                                                                                                                                                                                                                                                                      |

---

## 3. Estructura y arquitectura

```
src/
├─ api/            # Capa de datos: no conoce React
│  ├─ client.ts    # fetch + validación Zod + errores genéricos + /cdn para imágenes
│  ├─ schemas.ts   # Esquemas Zod de las respuestas
│  ├─ products.ts  # Catálogo (búsqueda + categoría + orden + paginación), detalle, categorías
│  ├─ orders.ts    # Pedido simulado (POST /carts/add)
│  └─ queries.ts   # queryOptions de TanStack Query
├─ features/
│  ├─ cart/        # cartLogic (puro y probado), store Zustand, panel «Tu nube», vuelo al carrito
│  ├─ catalog/     # Búsqueda con debounce, burbujas de categoría, orden, paginación, tarjeta, estados
│  └─ checkout/    # Esquema del formulario (probado) y último pedido (resumen en sessionStorage, sin datos personales)
├─ components/     # Piezas de marca reutilizables: Header, CartButton, Bruma, Floaties, Stars…
├─ pages/          # Una página por ruta
├─ lib/            # Formato de precios (US$ 59,00), hooks (debounce, inclinación 3D), categorías
└─ app/            # Layout y router
```

Decisiones:

- **Datos separados de la UI.** Los componentes solo consumen `queryOptions` y nunca llaman a `fetch`.
- **El estado de la URL manda.** Búsqueda, categoría, orden y página viven en `?q=&categoria=&orden=&pagina=`, con un solo hook (`useCatalogParams`). Cualquier cambio de filtro vuelve a la página 1.
- **Búsqueda sin condiciones de carrera.** Debounce de 350 ms. Cada combinación de filtros es una clave distinta de TanStack Query y la petición recibe su `AbortSignal`: una respuesta vieja nunca reemplaza la última búsqueda.
- **Carrito:**
  - `addItem` suma unidades en vez de duplicar líneas;
  - `clampQuantity` mantiene la cantidad entre 1 y el stock;
  - `cartTotals` calcula subtotal, ahorro y total;
  - el contador del header está en todas las páginas;
  - el carrito se persiste en `localStorage` y, al leerlo, se valida y corrige (datos corruptos, duplicados, cantidades sobre el stock);
  - se muestra como panel lateral (`<dialog>` nativo, con foco atrapado y cierre con Esc) y también en la página `/carrito`.
- **Checkout:**
  - redirige al catálogo si el carrito está vacío;
  - el botón se deshabilita mientras se envía el pedido;
  - un error se puede reintentar sin perder los datos;
  - la confirmación muestra el número de pedido y vacía el carrito.
- **Accesibilidad:**
  - HTML semántico, enlace «Saltar al contenido», `label` en todos los campos y errores asociados con `aria-describedby`;
  - foco visible, `aria-pressed` en filtros, `aria-live` en contadores y textos alternativos;
  - la tarjeta completa es un enlace sin anidar botones.
- **Seguridad («backend» simulado y seguro):**
  - El navegador solo habla con **rutas propias** (`/api`, `/cdn`). El proxy de Vite (en desarrollo) o las reglas de Netlify en producción (`_redirects`/`netlify.toml`; también hay `vercel.json`, nginx y `proxy.php`) reenvían al proveedor configurado del lado del servidor.
  - No hay credenciales, tokens ni contraseñas en el frontend. Las peticiones van con `credentials: 'omit'` y `referrerPolicy: 'no-referrer'`.
  - Cada respuesta se **valida con Zod**. Los errores que ve el usuario son genéricos y no exponen rutas ni detalles internos.
  - El formulario valida longitudes, bloquea `<` y `>` y normaliza el teléfono. El pedido solo envía `id` y `cantidad`: los datos personales no salen del navegador y no se guardan. No se piden datos de tarjeta.
  - Cabeceras: CSP estricta, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y HSTS (en producción, vía `_headers`; `npm run preview` aplica también la CSP).
  - No hay source maps en producción.
  - Antes de confirmar, el checkout **revalida precio y stock** contra la API; si algo cambió, actualiza el carrito y pide confirmar de nuevo.
  - Lo guardado en el navegador (carrito, favoritos, pedido) se valida al leerlo; las miniaturas solo se aceptan de rutas permitidas.
  - Diferencias entre entornos: Netlify (demo) y Vercel aplican CSP y HSTS; `npm run preview` aplica la CSP sin HSTS; nginx (Docker) y `proxy.php` aplican CSP y verifican el certificado del proveedor (nginx con `proxy_ssl_verify`).
  - Límite honesto: en una SPA, cualquier petición se puede ver en las DevTools. Lo que se oculta es la dirección del proveedor en el código del cliente (su nombre sí aparece en los créditos) y cualquier secreto, que nunca llega al cliente. En la demo (Netlify) el proxy solo acepta las rutas de productos, categorías, imágenes y `carts/add`; el resto responde 404.

---

## Pipeline de trabajo: diseño de UI y desarrollo

### Diseño de UI (antes de escribir código)

```text
Referencias ─▶ Exploración de marca ─▶ Manual de identidad ─▶ Prototipo FigCraft ─▶ Aprobación ─▶ Recursos
(tiendas        (2 variantes            (firma, color,          (10 pantallas,          (cada          (fotos de estudio,
 «juicy»)        descartadas)            tipografía, Bruma)      3 iteraciones)          iteración)     Bruma 3D)
```

| Paso                    | Qué se hizo                                                                                                              | Herramientas                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| 1. Referencias          | Moodboard de tiendas con productos que flotan, tipografía grande y animación en cada acción.                             | Dribbble, Behance                                |
| 2. Exploración de marca | Dos variantes (Mangolite y Lumalite) descartadas; se eligió **Nube Lite**, que conserva el «Lite» del reto.              | Codex (imagen), revisión de la autora            |
| 3. Manual de identidad  | Firma «nube en fuga», paleta (azul noche, cobalto, amarillo suave, blanco cálido), tipografías y uso de Bruma.           | Diseño de la autora                              |
| 4. Prototipo            | 10 pantallas interactivas (catálogo, carrito, detalle, checkout, confirmación, estados y móvil) generadas por script.    | FigCraft (suite ArtCraft)                        |
| 5. Aprobación           | Cada iteración pasó por aprobación antes de maquetar (V1 → V2 → **V3 aprobada**); lo mismo con la propuesta de tarjetas. | —                                                |
| 6. Recursos             | Fotos de estudio de 8 productos y la mascota Bruma en 3D (modelo, UV, texturas, rig y animaciones).                      | Codex `gpt-6.2-sol`, Hunyuan 3D, Blender, Modiff |
| 7. Sistema en código    | La paleta y la tipografía pasan a tokens de Tailwind (`@theme`); el modo oscuro solo redefine esos tokens.               | Tailwind v4, Storybook                           |

### Desarrollo

```text
Setup ─▶ Capa de datos ─▶ Historias HU-01…05 ─▶ Pruebas ─▶ Auditorías ─▶ Correcciones ─▶ Despliegue
(Vite,   (cliente +       (catálogo, detalle,   (Vitest,    (agente Claude,  (commits        (Netlify,
 TS,      Zod + proxy      carrito, checkout)    Testing     Codex astra:     pequeños por    FTP, Docker)
 lint)    /api y /cdn)                           Library,    responsive,      tema)
                                                 Playwright) código y
                                                             seguridad)
```

| Paso             | Qué se hizo                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Setup         | Vite + React 19 + TypeScript estricto, ESLint, Prettier, Tailwind, `.env` con la ruta de la API.                                      |
| 2. Capa de datos | `request()` con validación Zod, proxy propio `/api` y `/cdn`, TanStack Query (caché, cancelación, precarga).                          |
| 3. Historias     | HU-01 a HU-05 en orden; el carrito con lógica pura y probada antes de su interfaz.                                                    |
| 4. Pruebas       | Unitarias de la lógica (carrito, checkout, búsqueda, chat) y de un componente; E2E de la compra en escritorio y móvil.                |
| 5. Auditorías    | Una auditoría independiente con un agente Claude y tres con Codex en solo lectura (inicial, final y responsive + código y seguridad). |
| 6. Correcciones  | Cada hallazgo confirmado se corrigió y se subió en commits pequeños por tema; los que no aplicaron se verificaron y documentaron.     |
| 7. Despliegue    | Netlify (demo) con proxy de lista cerrada y cabeceras; alternativas listas para FTP (`proxy.php`), Vercel y Docker.                   |

Para cada cambio se repite el mismo ciclo corto: **escribir → `npm run check` → E2E → revisar en capturas a 360, 768 y 1280 px → commit**.

## 4. Limitaciones de la API y cómo se resolvieron

| Limitación                                                                | Solución                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/products/search` no se combina con `/products/category/{slug}`          | Solo categoría: paginación y orden en el servidor (`limit`/`skip`/`sortBy`). Categoría **y** búsqueda: se trae la categoría completa (unos 30 productos como máximo) y la búsqueda, el orden y la paginación se aplican en el cliente. Sin categoría: todo en el servidor (`search`, `sortBy`, `limit`/`skip`). |
| El orden por relevancia no existe                                         | «Relevancia» es el orden natural de la API.                                                                                                                                                                                                                                                                     |
| `POST /carts/add` no persiste nada                                        | Se usa como pedido simulado: el `id` que devuelve es el número de pedido.                                                                                                                                                                                                                                       |
| `/products/{id}` inexistente responde 404                                 | Se distingue el 404 (página «se fue volando» con enlace al catálogo) de otros errores (estado con «Reintentar»). Los 404 no se reintentan.                                                                                                                                                                      |
| `sortBy=price` ordena por precio de lista, no por el precio con descuento | La tarjeta muestra el precio de lista tachado debajo del final, así el orden se puede leer. Ordenar por precio final exigiría traer todo el catálogo.                                                                                                                                                           |
| Nombres de categoría en inglés                                            | Mapa a español en `lib/categories.ts`, con el nombre de la API como respaldo.                                                                                                                                                                                                                                   |
| La API no trae `description` con `select` si no se pide                   | Se pide explícitamente para que la búsqueda en cliente funcione igual.                                                                                                                                                                                                                                          |

---

## 5. Pendiente y mejoras con más tiempo

- **Lighthouse ≥ 90:** medir y ajustar. El visor 3D (`three.js`, unos 290 kB gzip) ya se carga diferido, pero se podría mostrar solo la ilustración en conexiones lentas (`navigator.connection`).
- Comprimir el GLB con Draco o Meshopt (hoy ~1,1 MB) y generar texturas KTX2.
- Sincronizar el carrito entre pestañas (evento `storage`).
- Dividir las páginas más grandes (`CatalogPage`, `ProductPage`, `CheckoutPage`) en piezas como `CatalogHero`, `ProductGallery` o `useCheckout`, y llevar el carrusel de categorías a un hook propio.
- En Netlify y Vercel las reescrituras no pueden limitar métodos HTTP ni validar que `:id` sea numérico (Vercel sí lo valida); con más tiempo, una función de servidor con la misma lista cerrada que `proxy.php`.
- Medir Lighthouse (Performance y Accesibilidad) sobre la URL pública.
- Probar la imagen Docker en CI: en la máquina de desarrollo no había Docker instalado, así que se escribió pero no se ejecutó aquí.
- Un BFF real (función serverless) que añada rate limiting y firme los pedidos, en lugar del proxy de reescritura.

---

## 6. Tiempo invertido (aprox.)

| Bloque                                                                                              | Tiempo               |
| --------------------------------------------------------------------------------------------------- | -------------------- |
| Análisis del enunciado e informe de recursos                                                        | 20 min               |
| Dirección de arte: exploraciones, manual Nube Lite y diseño interactivo en FigCraft (3 iteraciones) | 65 min               |
| Rig y animaciones de Bruma (Blender CLI) y video                                                    | 20 min (en paralelo) |
| Setup y estructura                                                                                  | 10 min               |
| Capa de datos y catálogo (búsqueda, filtros, orden, paginación, estados)                            | 25 min               |
| Detalle de producto                                                                                 | 10 min               |
| Carrito y persistencia (lógica pura, store, panel, vuelo al carrito)                                | 15 min               |
| Checkout y confirmación                                                                             | 15 min               |
| Seguridad (proxy, Zod, cabeceras)                                                                   | 10 min               |
| Pruebas unitarias y E2E                                                                             | 15 min               |
| README y entrega                                                                                    | 10 min               |
| Auditorías (agente Claude y Codex) y sus correcciones                                               | 20 min               |
| Bonus: Docker, favoritos, modo oscuro, Storybook y rediseño de miniaturas                           | 35 min               |

---

## 7. Uso de IA

Se usaron asistentes de IA, declarados aquí como pide la prueba. Todo el código fue revisado y se puede explicar y modificar en la revisión.

| Herramienta                                  | Uso                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Claude Code (Claude Opus 5.5, Anthropic)** | Asistente principal. Análisis del enunciado, propuesta de arquitectura, implementación de la app, pruebas, generación del diseño en FigCraft por script, rig y animaciones de Bruma con Blender CLI, este README y la presentación.                                                                                                                                                                                                                             |
| **Agente auditor (Claude, subagente)**       | Auditoría independiente contra el enunciado, más checklists de diseño web y animación. Encontró 3 bloqueantes (alcance de Vitest, foco invisible en tarjetas y carrito guardado corrupto) y 10 puntos importantes: todos corregidos.                                                                                                                                                                                                                            |
| **Codex CLI**                                | Exploración inicial de diseño (tableros de referencia), **fotos de estudio** de 8 productos (a partir de la foto de la API: iluminación de producto y elementos como el labial corrido o la salpicadura de batido; se usan en tarjetas, detalle y el favorito de la semana) y una **auditoría de código en modo solo lectura**. De 15 hallazgos se corrigieron 11, dos de ellos en parte; 2 quedaron documentados como mejora y 2 no aplicaron al verificarlos. |
| **Hunyuan 3D**                               | Modelado base de la mascota Bruma (hecho por la autora).                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Suite ArtCraft (FigCraft, PhotoCraft)**    | Prototipo interactivo y recorte de imágenes de producto.                                                                                                                                                                                                                                                                                                                                                                                                        |

### Pipeline 3D de Bruma

| Paso                | Herramienta                                    | Quién                                                                                                                                                                                            |
| ------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Modelo base         | Hunyuan 3D                                     | La autora                                                                                                                                                                                        |
| Apertura de UV      | Blender                                        | La autora                                                                                                                                                                                        |
| Texturas            | Modiff                                         | La autora                                                                                                                                                                                        |
| Rig y 4 animaciones | Blender por línea de comandos (scripts Python) | Claude Code: huesos, pesos por color de textura, animaciones (reposo, saludo, explora, celebra), chequeo automático de choques y exportación a GLB. La malla original no se modificó (checksum). |
| Visor en la web     | `@google/model-viewer`                         | Carga diferida, con la ilustración de respaldo y sin 3D con movimiento reducido                                                                                                                  |

### Modelos de IA usados

| Modelo                          | Dónde       | Para qué                                                                          |
| ------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| **Claude Opus 5.5** (Anthropic) | Claude Code | Asistente principal: arquitectura, código, pruebas, rig 3D, README y presentación |
| **Claude** (subagente)          | Claude Code | Primera auditoría independiente contra el enunciado                               |
| **gpt-6.2-sol**                 | Codex CLI   | Generación de imagen: tableros de referencia y las 8 fotos de estudio             |
| **gpt-6.3-astra**               | Codex CLI   | Auditorías de código en modo solo lectura (segunda y auditoría final)             |
| **Hunyuan 3D**                  | —           | Modelo base de Bruma                                                              |
| **Modiff**                      | —           | Texturas de Bruma                                                                 |

---

## Créditos

- Productos, imágenes y reseñas: [DummyJSON](https://dummyjson.com).
- Marca Nube Lite y mascota Bruma: ficción creada para esta prueba.
- Tipografías: Nunito (Google Fonts). Segoe UI con respaldo en Nunito Sans.
