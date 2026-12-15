# Río Claro frontend (Next.js)

App Router. Setup completo: [README de la raíz](../../README.md).

```bash
pnpm dev:web
```

http://localhost:3000 — Inicio. Servicios, Nosotros, Proyectos y Maquinaria salen de `app/[slug]/page.tsx`.

El cliente Strapi está en `src/lib/strapi.ts`. Si el CMS no responde, las páginas usan `src/content/site.json`.
