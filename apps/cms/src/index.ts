import type { Core } from "@strapi/strapi";

async function seedSiteSetting(strapi: Core.Strapi) {
  const existing = await strapi.db.query("api::site-setting.site-setting").findOne({});

  if (existing) return;

  await strapi.documents("api::site-setting.site-setting").create({
    data: {
      siteName: "Río Claro",
      tagline: "Territorio · Trabajo · Progreso",
      primaryCta: { label: "Cotiza aquí", href: "/contacto", variant: "primary" },
      navItems: [
        { label: "Nosotros", href: "/nosotros" },
        { label: "Servicios", href: "/servicios" },
        { label: "Proyectos", href: "/proyectos" },
        { label: "Sustentabilidad", href: "/sustentabilidad" },
        { label: "Contacto", href: "/contacto" },
      ],
    },
  });

  strapi.log.info("Seeded site settings");
}

async function setPublicPermissions(strapi: Core.Strapi) {
  const publicRole = await strapi.db.query("plugin::users-permissions.role").findOne({
    where: { type: "public" },
  });

  if (!publicRole) return;

  const permissions = [
    "api::page.page.find",
    "api::page.page.findOne",
    "api::site-setting.site-setting.find",
  ];

  for (const action of permissions) {
    const existing = await strapi.db.query("plugin::users-permissions.permission").findOne({
      where: { role: publicRole.id, action },
    });

    if (!existing) {
      await strapi.db.query("plugin::users-permissions.permission").create({
        data: { action, role: publicRole.id },
      });
    }
  }

  strapi.log.info("Public find permissions enabled for page and site-setting");
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await seedSiteSetting(strapi);
    await setPublicPermissions(strapi);
  },
};
