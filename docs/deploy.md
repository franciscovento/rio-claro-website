# Desplegar Río Claro

El sitio son dos procesos del mismo repositorio: Next.js sirve la web y Strapi guarda el contenido. Las fotos no viven en la mediateca de Strapi; viajan con el frontend.

## Qué va en cada lado

| Pieza | Dónde está | Cómo llega a producción |
|---|---|---|
| Textos, navegación, WhatsApp, orden de secciones | Strapi (`Page` y `Site Setting`) | Base de datos del CMS. En el primer arranque, si no hay páginas, Strapi copia `apps/web/src/content/site.json`. |
| Fotos de obras y maquinaria | `apps/web/public/media/` | El build de Next las publica en `/media/...`. Strapi solo guarda esa ruta en el campo de texto `imageSrc`. |
| Logos de clientes | `apps/web/public/brand/clients/` | Igual: archivos estáticos del frontend. |
| Logo Río Claro | `packages/ui/src/components/Logo/` | Queda dentro del bundle de la interfaz. |
| Respaldo si Strapi no responde | `apps/web/src/content/site.json` | Next lo usa solo cuando el CMS no devuelve secciones. |

La mediateca de Strapi (`apps/cms/public/uploads`) está vacía en este proyecto. Subir una imagen ahí no cambia el sitio hasta que el campo `imageSrc` de la sección apunte a una URL que el navegador pueda abrir.

## Servidor

- Node.js `24.21.x` (el archivo `.nvmrc` fija `24.21.0`)
- pnpm `12.3.4` (`corepack enable`)
- Un disco persistente para la base de Strapi
- Herramientas para compilar `better-sqlite3` si la base sigue siendo SQLite: `python3`, `make` y `g++`

SQLite sirve para un solo proceso de Strapi. Si más adelante hay más de una instancia, cambia `DATABASE_CLIENT` a `postgres` e instala el driver:

```bash
pnpm --filter @rio-claro/cms add pg
```

## Variables

`apps/cms/.env` (no se commitea):

```bash
HOST=0.0.0.0
PORT=1337
APP_KEYS="clave1,clave2,clave3,clave4"
API_TOKEN_SALT=
ADMIN_JWT_SECRET=
TRANSFER_TOKEN_SALT=
JWT_SECRET=
ENCRYPTION_KEY=
DATABASE_CLIENT=sqlite
DATABASE_FILENAME=.tmp/data.db
```

Genera secretos nuevos, no reutilices los de ejemplo:

```bash
node -e "console.log([...Array(4)].map(() => require('crypto').randomBytes(16).toString('base64url')).join(','))"
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Para Postgres, además: `DATABASE_URL` o `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`.

`apps/web/.env.local` (o las variables del proceso de Next):

```bash
STRAPI_URL=http://127.0.0.1:1337
NEXT_PUBLIC_STRAPI_URL=http://127.0.0.1:1337
```

`STRAPI_URL` es la dirección desde la cual el servidor de Next lee el CMS. Si ambos procesos están en la misma máquina, usa `127.0.0.1`, no el dominio público.

## Build y arranque

```bash
nvm use
corepack enable
pnpm install

pnpm build:cms
pnpm build:web

pnpm --filter @rio-claro/cms start
pnpm --filter @rio-claro/web start
```

Next escucha en el puerto `3000`. Strapi escucha en `1337`.

La primera vez que Strapi arranca con una base vacía crea las cinco páginas publicadas y la configuración del sitio, incluido el número de WhatsApp de marcador `56900000000`. Entra a `https://<dominio-del-cms>/admin`, crea el usuario administrador y cambia ese número en Site Setting.

Si ya editaste el contenido en local y quieres llevarlo, copia `apps/cms/.tmp/data.db` al servidor antes del primer `start`. El seed no vuelve a crear un slug que ya existe.

## Proxy

Pon HTTPS delante de los dos puertos. Ejemplo con Caddy:

```caddy
sitio.ejemplo.cl {
  reverse_proxy 127.0.0.1:3000
}

cms.ejemplo.cl {
  reverse_proxy 127.0.0.1:1337
}
```

El admin de Strapi no hace falta que sea público para que la web funcione. Sí tiene que ser alcanzable por ti, con HTTPS, cuando quieras editar.

## Comprobar

1. `https://cms.ejemplo.cl/api/site-setting` responde con la navegación.
2. `https://sitio.ejemplo.cl` muestra Inicio, y `/servicios`, `/maquinaria`, `/proyectos` y `/nosotros` responden.
3. Una foto de `/media/hero-home.jpg` carga.
4. Cotizar abre el diálogo y el enlace de WhatsApp usa el número guardado en Strapi.
