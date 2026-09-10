# Río Claro CMS (Strapi 5)

CMS del monorepo. Setup completo: [README de la raíz](../../README.md).

```bash
# desde la raíz
pnpm install
cp apps/cms/.env.example apps/cms/.env   # genera secretos reales
pnpm dev:cms
```

Admin: http://localhost:1337/admin

## Modelo

| Tipo | Rol |
|---|---|
| `Site Setting` (single) | Logo/nav/CTA → componente `Header` |
| `Page` (collection) | `slug` + dynamic zone `sections` |

Los componentes de `sections.*` y `shared.*` copian las props de `@rio-claro/ui`. El frontend todavía no renderiza páginas CMS; el modelo queda listo para esa tarea.
