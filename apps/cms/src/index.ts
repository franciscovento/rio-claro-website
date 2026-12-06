import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Core } from "@strapi/strapi";

type SiteFile = {
  settings: Record<string, unknown>;
  pages: Array<{
    title: string;
    slug: string;
    seoDescription?: string;
    sections: unknown[];
  }>;
};

function loadSite(): SiteFile {
  const file = join(process.cwd(), "../web/src/content/site.json");
  return JSON.parse(readFileSync(file, "utf8")) as SiteFile;
}

async function seedSiteSetting(strapi: Core.Strapi) {
  const { settings } = loadSite();
  const existing = await strapi.db.query("api::site-setting.site-setting").findOne({});

  if (!existing) {
    await strapi.documents("api::site-setting.site-setting").create({
      data: settings as never,
    });
    strapi.log.info("Seeded site settings");
    return;
  }

  if (!existing.whatsappNumber) {
    await strapi.documents("api::site-setting.site-setting").update({
      documentId: existing.documentId,
      data: settings as never,
    });
    strapi.log.info("Updated site settings with navigation and WhatsApp placeholder");
  }
}

async function seedPages(strapi: Core.Strapi) {
  const { pages } = loadSite();

  for (const page of pages) {
    const existing = await strapi.documents("api::page.page").findFirst({
      filters: { slug: { $eq: page.slug } },
    });
    if (existing) continue;

    await strapi.documents("api::page.page").create({
      data: {
        title: page.title,
        slug: page.slug,
        seoDescription: page.seoDescription,
        sections: page.sections,
      } as never,
      status: "published",
    });
    strapi.log.info(`Seeded page ${page.slug}`);
  }
}

/** Republish site.json into Strapi when the file changes, so published pages match the reference. */
async function syncSiteContent(strapi: Core.Strapi) {
  const site = loadSite();
  const stampPath = join(process.cwd(), ".tmp/site-content-stamp");
  const stamp = createHash("sha1").update(JSON.stringify(site)).digest("hex");
  if (existsSync(stampPath) && readFileSync(stampPath, "utf8") === stamp) return;

  const settings = await strapi.db.query("api::site-setting.site-setting").findOne({});
  if (settings?.documentId) {
    await strapi.documents("api::site-setting.site-setting").update({
      documentId: settings.documentId,
      data: site.settings as never,
    });
  }

  for (const page of site.pages) {
    const published = await strapi.documents("api::page.page").findFirst({
      filters: { slug: { $eq: page.slug } },
      status: "published",
    });
    if (!published?.documentId) continue;

    await strapi.documents("api::page.page").update({
      documentId: published.documentId,
      data: { sections: page.sections } as never,
    });
    await strapi.documents("api::page.page").publish({
      documentId: published.documentId,
    });
    strapi.log.info(`Synced page ${page.slug}`);
  }

  writeFileSync(stampPath, stamp);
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
    await seedPages(strapi);
    await syncSiteContent(strapi);
    await setPublicPermissions(strapi);
  },
};
