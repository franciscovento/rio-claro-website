# Río Claro — web, CMS y design system

Monorepo de la web corporativa **Río Claro Maquinarias** (Ruta 2 · Flujo). Contiene el frontend Next.js, el CMS Strapi y la librería de componentes documentada en Storybook.

El sitio público (Inicio, Servicios, Maquinaria, Proyectos y Nosotros) se compone desde Strapi. Si el CMS no responde, el frontend usa el mismo contenido de respaldo en `apps/web/src/content/site.json`.

## Requisitos

- **Node.js 24.21.x** (Active LTS *Krypton*). El `.nvmrc` fija `24.21.0`.
- **pnpm 10+** (el repo declara `packageManager`: `pnpm@12.3.4`)

```bash
nvm use        # o: nvm install
corepack enable
```

## Arranque local

```bash
git clone <repo>
cd web-rio-claro
pnpm install

# CMS (terminal 1)
cp apps/cms/.env.example apps/cms/.env   # si aún no existe; genera secretos reales
pnpm dev:cms

# Frontend (terminal 2)
cp apps/web/.env.example apps/web/.env.local
pnpm dev:web

# Storybook (terminal 3)
pnpm dev:storybook
```

| App | URL |
|---|---|
| Next.js | http://localhost:3000 |
| Strapi admin | http://localhost:1337/admin |
| Storybook | http://localhost:6006 |

La primera vez que abras Strapi, crea el usuario administrador. El bootstrap deja permisos públicos de lectura en `Page` y `Site Setting`, y siembra navegación + CTA por defecto.

### Secretos de Strapi

No commitees `apps/cms/.env`. Genera valores:

```bash
node -e "console.log([...Array(4)].map(() => require('crypto').randomBytes(16).toString('base64url')).join(','))"
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Claves: `APP_KEYS` (4, separadas por coma), `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY`.

## Estructura

```
apps/web          Next.js 16 App Router  →  sitio
apps/cms          Strapi 5 + SQLite      →  contenido
packages/ui       tokens + componentes + Storybook
docs/branding     PDF de dirección creativa
```

### Por qué este corte

- **Monorepo pnpm.** Misma receta que un sitio + CMS (referencia: marius-web / marius-cms), pero con un tercer paquete de UI. Un solo clone, un lockfile, scripts en la raíz. pnpm aísla React 19 (Next / UI) de React 18 (Strapi) sin pelear hoists.
- **`packages/ui` + Storybook Vite, no Storybook-dentro-de-Next.** Los bloques tienen que poder diseñarse sin levantar el App Router. Las props son datos serializables (las mismas que Strapi va a enviar). Next.js envuelve el paquete con `transpilePackages`.
- **Strapi dynamic zone ≡ componentes UI.** `sections.hero` → `<Hero />`, `shared.card` → `<Card />`, etc. Las páginas se arman en el CMS, no como rutas nuevas por sección.
- **SQLite en local**, igual que Marius: un archivo, cero Docker para desarrollar. Postgres queda para un entorno desplegado.
- **Node 24 LTS, no 26 Current.** “Latest stable” en producción es Active LTS. Strapi 5 documenta soporte de LTS pares (`22`, `24`, `26`); 24.21 es el LTS activo al momento de armar el repo. Next.js 16.3 y Strapi 5.53 se instalaron con `@latest` en esa misma fecha.

## Design tokens

Fuente: *Dirección creativa ruta 2 Río Claro* (Marlis).

| Token | Valor | Uso |
|---|---|---|
| Naranjo máquina | `#F05A28` | CTA, acentos, trayectorias |
| Azul medianoche | `#172A3A` | Soporte, header on-light, fondos técnicos |
| Verde lima técnico | `#8CC63F` | Dirección, contraste, gráficos |
| Blanco cálido | `#F3F2ED` | Fondos, respiro |
| Negro grafito | `#171717` | Texto, alto contraste |

**Tipografía**

| Rol en la marca | Web (licencia abierta) |
|---|---|
| Títulos — Nitti Grotesk Condensed | Barlow Condensed |
| Cuerpo — Neue Haas Grotesk | Inter + stack Helvetica Neue |
| Datos — Space Grotesk | Space Grotesk (Google/Fontsource) |

Cuando existan los archivos licenciados, se cambian las variables `--rc-font-*` en `packages/ui/src/styles/tokens.css`. No hay que tocar los componentes.

Tratamientos visuales cubiertos por componentes: trayectorias (flow / diagonal / pattern), overlay sobre fotografía, iconografía lineal, CTA píldora, header overlay sobre hero, sección navy con patrón.

## Storybook

Los stories viven junto al componente (`*.stories.tsx`). Convención: al menos una story de uso previsto, más estados (tono, tamaño, overlay, responsive vía viewport de Storybook).

```bash
pnpm dev:storybook          # http://localhost:6006
pnpm build:storybook        # packages/ui/storybook-static
```

## Cómo se compone una página

1. En Strapi, una `Page` tiene `slug` y `sections` (dynamic zone).
2. Next.js resuelve Inicio en `app/page.tsx` y el resto en `app/[slug]/page.tsx` (`servicios`, `nosotros`, `proyectos`, `maquinaria`) con `getPageBySlug` (`apps/web/src/lib/strapi.ts`).
3. `PageSections` convierte cada bloque del CMS en el componente de `@rio-claro/ui`. Si Strapi no responde, se usa `apps/web/src/content/site.json`.

El video de Nosotros toma la miniatura de YouTube (`i.ytimg.com`) hasta que empieza la reproducción. No lleva una foto local encima del reproductor.

### Sitio publicado (`/site.json`)

En producción (export estático en cPanel), el frontend vuelve a pedir `/site.json` al cargar y pinta textos, secciones y ajustes de sitio desde ahí. El HTML del build sirve de respaldo hasta que llega el JSON; **recarga la página pública** (una vez) para ver lo que guardaste en el editor.

El build copia `apps/web/src/content/site.json` a `apps/web/public/site.json` (ese archivo generado no se commitea). En desarrollo con `pnpm dev:web` el comportamiento es el mismo: conviene tener `public/site.json` actualizado (se regenera al arrancar o al cambiar la config de Next).

En el repo hay `apps/web/public/.htaccess` para el hosting Apache: `ErrorDocument 404` apunta a `/404.html` del export, y `site.json` sale con `Cache-Control: no-store` para que el navegador no quede con contenido viejo. En Next.js, rutas inexistentes usan `apps/web/src/app/not-found.tsx`.

### Editor en cPanel (sin Node)

El contenido del sitio estático se edita en **https://tu-dominio/admin/** (también `/editor.php`, que redirige ahí). Solo hace falta PHP en el hosting; no corre Node ni Strapi en cPanel.

**Contraseña:** en el servidor, copia `apps/web/public/admin/editor-config.sample.php` a `editor-config.php` en la misma carpeta y sigue las instrucciones del archivo (hash o `password_sha256`). Ese `editor-config.php` **no se commitea** (está en `.gitignore`). Una vez dentro, la pantalla **Contraseña** puede regenerar el archivo.

**Menú lateral**

| Entrada | Qué hace |
|---|---|
| **Sitio** | Marca, navegación, CTA global, WhatsApp, etc. |
| Cada **página** | Desplegable con **Meta** y cada **sección** del `site.json` |
| **Medios** | Imágenes y vídeos bajo pestañas |
| **Estilos** | Guía visual de variantes de botón y tonos de sección |
| **SEO** | Título y meta description por página, `robots.txt`, regenerar `sitemap.xml` |
| **Contraseña** | Cambiar la clave del editor |

**Medios — Imágenes / Vídeos:** sustituye un archivo por otro **con el mismo nombre y formato** (reemplazo en sitio). Las rutas en `site.json` que apuntan a ese archivo reciben `?v=` con la marca de tiempo del archivo, de modo que el sitio público muestra el archivo nuevo tras **una recarga**.

**SEO:** edita el título y la descripción de cada página en el JSON. `robots.txt` y `sitemap.xml` se guardan en la **raíz del sitio** (`apps/web/public/` en el repo; en cPanel, junto al HTML en `public_html`), no dentro de `admin/`. Puedes regenerar el sitemap desde el editor.

**Estilos:** referencia de los valores `variant` en CTAs y `tone` en secciones. Al editar una sección, esos campos son **selectores tipo chip** (no hay que memorizar códigos).

**Listas repetibles** (tarjetas, ítems, fotos, viñetas, estadísticas, etc.): se muestran como lista vertical; cada bloque se **colapsa** al título de la fila; **Mover** (⋮⋮) arrastra para reordenar. Si el objeto lleva un campo `index` tipo `01`, `02`, se renumera al guardar el nuevo orden.

**Campos:** la ruta JSON (`pages.0.sections.1.title`, etc.) va en el **tooltip del `<label>`** (pasa el cursor por la etiqueta), no como subtítulo visible.

## Preview estático

`pnpm preview:static` exporta el sitio a `preview/` para revisarlo sin el CMS. Esa carpeta no se commitea.

```bash
pnpm preview:static
python3 -m http.server 3000 --directory preview
```

Inicio queda en http://localhost:3000/. El resto se abre con el archivo: `servicios.html`, `nosotros.html`, `proyectos.html`, `maquinaria.html`. El export deja una carpeta por slug sin `index.html`, así que la ruta limpia (`/servicios`) no resuelve con este servidor.

Para cPanel, sube `preview_cpanel.zip` a `public_html` y extráelo. Este monorepo no commitea `preview_cpanel/` ni el zip: el export vive en su propio repositorio git dentro de `preview_cpanel/`. Después:

1. Sube la carpeta **`admin/`** del repo (`index.php`, `admin.css`, `.htaccess`, `.user.ini` y el sample de config). Crea **`editor-config.php`** en el servidor a partir del sample (no subas ni documentes la contraseña real en el repo).
2. La **primera vez**, si no vienen en el zip, sube también **`robots.txt`**, **`sitemap.xml`** y **`.htaccess`** de `apps/web/public/` a la raíz de `public_html`.
3. El sitio queda en `/`; el editor en **`/admin`**.

Strapi y `pnpm` siguen siendo para desarrollo local; en el hosting solo corre el export estático + el editor PHP.

### Repositorio de `preview_cpanel`

`preview_cpanel/` es un repositorio git aparte, en la rama `main`. No forma parte del historial de este monorepo: `.gitignore` lo excluye, igual que `preview/` y `preview_cpanel.zip`.

Ese repo versiona el export estático listo para cPanel (HTML, `_next/`, medios, `site.json` y el editor PHP). Quedan fuera `admin/editor-config.php` (hash de la contraseña), `site.json.bak`, los `.zip` y `.DS_Store`.

```bash
cd preview_cpanel
git status
git log --oneline
```

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Next + Strapi en paralelo |
| `pnpm dev:web` | Solo frontend |
| `pnpm dev:cms` | Solo Strapi (`strapi develop`) |
| `pnpm dev:storybook` | Solo librería |
| `pnpm build:web` | Build de Next.js |
| `pnpm preview:static` | Export estático en `preview/` |
| `pnpm build:cms` | Build del admin Strapi |
| `pnpm lint` | ESLint del frontend |

## Referencias usadas al armar esto

- [Next.js App Router](https://nextjs.org/docs)
- [Strapi 5 CLI](https://docs.strapi.io/cms/installation/cli)
- [Storybook + stories](https://storybook.js.org/docs/get-started/whats-a-story)
- [pnpm workspaces](https://pnpm.io/workspaces)
- Estructura de `marius-web` / `marius-cms` (cliente Strapi, SQLite, seed de permisos, App Router)
