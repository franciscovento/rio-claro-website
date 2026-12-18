import type { ReactNode } from "react";
import {
  Button,
  Card,
  CardScroller,
  CaseList,
  type CaseItem,
  Container,
  FeatureList,
  Heading,
  Hero,
  LogoRow,
  MediaImage,
  Section,
  StatRow,
  Steps,
  Testimonials,
  Text,
  type ButtonVariant,
  type CardVariant,
  type Cta,
  type SectionTone,
} from "@rio-claro/ui";
import { logoCarouselEnabled } from "../lib/flags";
import type { Page, SiteSetting } from "../lib/strapi";
import { ContactBand } from "./ContactBand";
import { Reveal } from "./Reveal";
import { YouTubeEmbed } from "./YouTubeEmbed";
import styles from "./sections.module.css";

type CtaData = { label?: string; href?: string; variant?: string } | null;

type SectionData = {
  __component: string;
  anchor?: string;
  [key: string]: unknown;
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

const clientLogos = [
  { label: "Constructora Grupo Alerce", imageSrc: "/brand/clients/grupo-alerce.png" },
  { label: "Vanguard", imageSrc: "/brand/clients/vanguard.png" },
  { label: "Del Bosque", imageSrc: "/brand/clients/del-bosque.png" },
  { label: "JCS Constructora", imageSrc: "/brand/clients/ics.png" },
  { label: "Don Julio", imageSrc: "/brand/clients/don-julio.png" },
  { label: "Sepco", imageSrc: "/brand/clients/sepco.png" },
  { label: "Agrícola Villarrica", imageSrc: "/brand/clients/agricola-villarrica.png" },
];

function Ctas({ cta, secondary, className }: { cta?: CtaData; secondary?: CtaData; className?: string }) {
  if (!cta?.label && !secondary?.label) return null;
  return (
    <div className={className ? `${styles.actions} ${className}` : styles.actions}>
      {cta?.label && cta.href ? (
        <Button href={cta.href} variant={(cta.variant as ButtonVariant) || "primary"} withArrow={false}>
          {cta.label}
        </Button>
      ) : null}
      {secondary?.label && secondary.href ? (
        <Button
          href={secondary.href}
          variant={(secondary.variant as ButtonVariant) || "navy"}
          withArrow={false}
        >
          {secondary.label}
        </Button>
      ) : null}
    </div>
  );
}

function toCta(value: unknown): Cta | undefined {
  const cta = value as CtaData;
  if (!cta?.label || !cta.href) return undefined;
  return {
    label: cta.label,
    href: cta.href,
    variant: cta.variant as Cta["variant"],
  };
}

function toneOf(value: unknown): SectionTone {
  if (value === "navy" || value === "warm" || value === "grafito" || value === "light") return value;
  return "light";
}

function Block({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <div id={id} className={styles.anchor}>
      {children}
    </div>
  );
}

function renderSection(section: SectionData, index: number, settings?: SiteSetting) {
  const id = section.anchor;

  if (section.__component === "sections.hero") {
    const requested = section.layout;
    const layout =
      requested === "poster" ||
      requested === "stage" ||
      requested === "band" ||
      requested === "frame" ||
      requested === "portfolio" ||
      requested === "billboard"
        ? requested
        : index === 0
          ? "stage"
          : section.align === "center"
            ? "band"
            : undefined;
    return (
      <Hero
        key={index}
        layout={layout}
        kicker={(section.kicker as string) || undefined}
        title={String(section.title || "")}
        accentTitle={(section.accentTitle as string) || undefined}
        description={(section.description as string) || undefined}
        imageSrc={(section.imageSrc as string) || undefined}
        imageAlt={(section.imageAlt as string) || ""}
        videoSrc={(section.videoSrc as string) || undefined}
        videoPriority={index === 0}
        showTrajectories={section.showTrajectories !== false}
        showHeader={false}
        centerLine={(section.centerLine as string) || undefined}
        size={(section.size as "full" | "default" | "tall" | "lead") || "default"}
        placement={(section.placement as "center" | "end") || "center"}
        align={layout === "band" ? "start" : section.align === "center" ? "center" : "start"}
        scrollTarget={(section.scrollTarget as string) || undefined}
        iconItems={[]}
        cta={section.cta === null ? null : toCta(section.cta)}
        secondaryCta={toCta(section.secondaryCta)}
      />
    );
  }

  if (section.__component === "sections.stat-row") {
    return (
      <Block key={index} id={id}>
        <StatRow
          tone={section.tone === "navy" ? "navy" : "light"}
          variant={section.variant === "metric" ? "metric" : "display"}
          heading={(section.heading as string) || undefined}
          scrollTarget={(section.scrollTarget as string) || undefined}
          items={asArray(section.items)}
        />
      </Block>
    );
  }

  if (section.__component === "sections.logo-row") {
    const items = asArray<{ label: string; imageSrc?: string }>(section.items);
    const isClients = section.anchor === "clientes" || section.heading === "Nuestros clientes";
    const logos = items.some((item) => item.imageSrc) ? items : isClients ? clientLogos : items;
    return (
      <Block key={index} id={id}>
        <Section width="wide">
          <LogoRow heading={section.heading as string} items={logos} carousel={logoCarouselEnabled} />
        </Section>
      </Block>
    );
  }

  if (section.__component === "sections.feature-list") {
    return (
      <Block key={index} id={id}>
        <Section
          width={section.variant === "chips" ? "page" : "wide"}
          className={section.variant === "chips" ? styles.chipsSection : undefined}
        >
          <FeatureList
            heading={section.heading as string}
            intro={section.intro as string}
            variant={(section.variant as "rows" | "chips") || "rows"}
            imageSrc={(section.imageSrc as string) || undefined}
            imageAlt={(section.imageAlt as string) || ""}
            items={asArray(section.items)}
          />
          {section.variant === "chips" ? (
            <div className={`${styles.actions} ${styles.centered}`}>
              <Button href="#cotizar" withArrow={false}>
                Cotizar
              </Button>
            </div>
          ) : null}
        </Section>
      </Block>
    );
  }

  if (section.__component === "sections.card-grid") {
    const tone = toneOf(section.tone);
    const onDark = tone === "navy" || tone === "grafito";
    const columns =
      section.anchor === "mision"
        ? styles.missionCards
        : section.anchor === "industrias"
          ? `${styles.grid3} ${styles.industry}`
          : section.columns === "2"
            ? styles.grid2
            : section.columns === "6"
              ? styles.grid6
              : styles.grid3;
    const cards = asArray<Record<string, unknown>>(section.cards).map((card) => (
      <Card
        key={String(card.title)}
        variant={(card.variant as CardVariant) || "content"}
        title={String(card.title || "")}
        description={card.description as string}
        href={card.href as string}
        imageSrc={card.imageSrc as string}
        imageAlt={(card.imageAlt as string) || ""}
        overlay={(card.overlay as "none" | "scrim" | "trajectories" | "diagonal") || "none"}
        eyebrow={card.eyebrow as string}
        actionLabel={card.actionLabel as string}
        specs={card.specs as string}
        showSpecs={section.anchor !== "flota"}
        ficha={Boolean(card.ficha)}
        appearance={
          section.anchor === "equipos"
            ? "sheet"
            : section.anchor === "flota"
              ? "fleet"
            : section.anchor === "industrias"
              ? "industry"
              : section.anchor === "ejecutados"
                ? "executed"
              : section.anchor === "proyectos-home"
                ? "work"
                : section.anchor === "mision"
                  ? "brief"
                  : undefined
        }
        onDark={onDark && card.variant === "content"}
      />
    ));

    const centered = section.align === "center";
    const fleet = section.anchor === "flota";
    const brief = section.anchor === "mision";
    const gallery = section.anchor === "galeria";
    const photos = asArray<{ imageSrc?: string; imageAlt?: string }>(section.photos).filter(
      (photo) => photo.imageSrc,
    );
    const missionImage = brief
      ? section.imageSrc
        ? String(section.imageSrc)
        : photos.length > 0
          ? null
          : null
      : null;
    const split = !fleet && !centered && !brief && !gallery && Boolean((section.cta as CtaData)?.label);
    const catalog = section.anchor === "equipos";
    const cardLayout = section.carousel ? (
      <CardScroller label={String(section.heading || "Contenido")}>{cards}</CardScroller>
    ) : (
      <div className={`${columns} ${styles.stagger}${catalog ? ` ${styles.catalogGrid}` : ""}`}>{cards}</div>
    );
    const industries = section.anchor === "industrias";
    const works = section.anchor === "ejecutados";
    const heading = section.heading ? (
      <Heading
        as="h2"
        size="h2"
        tone={onDark ? "blanco" : "grafito"}
        className={
          industries
            ? styles.industryTitle
            : catalog
              ? styles.catalogTitle
              : works
                ? styles.workTitle
                : section.anchor === "proyectos-home"
                  ? styles.homeTitle
                  : fleet
                    ? styles.fleetTitle
                    : undefined
        }
      >
        {String(section.heading)}
      </Heading>
    ) : null;
    const intro = section.intro ? (
      <Text
        className={
          catalog
            ? styles.catalogLead
            : industries
              ? styles.industryLead
              : section.anchor === "proyectos-home" || fleet
                ? styles.homeLead
                : undefined
        }
        tone={onDark ? "blanco" : undefined}
      >
        {String(section.intro)}
      </Text>
    ) : null;
    const collage =
      brief && photos.length > 0 ? (
        <div className={`${styles.missionCollage} ${styles.stagger}`} aria-hidden={false}>
          {photos.map((photo) => (
            <img key={String(photo.imageSrc)} src={String(photo.imageSrc)} alt={photo.imageAlt || ""} />
          ))}
        </div>
      ) : brief && missionImage ? (
        <MediaImage
          src={missionImage}
          alt={String(section.imageAlt || "")}
          aspect="photo"
          className={styles.missionPhoto}
        />
      ) : null;

    return (
      <Block key={index} id={id}>
        <Section
          tone={tone}
          contained={!fleet}
          width={
            section.anchor === "proyectos-home"
              ? "wide"
              : works || brief || gallery
                ? "page"
                : "default"
          }
          className={
            fleet
              ? styles.fleetSection
              : works
                ? styles.worksSection
                : brief
                  ? styles.missionSection
                  : gallery
                    ? styles.gallerySection
                    : undefined
          }
        >
          {fleet ? (
            <div className={styles.fleet}>
              <img className={styles.fleetMark} src="/brand/fleet-lines.svg" alt="" aria-hidden width={638} height={1102} />
              <div className={styles.fleetHead}>
                <div className={styles.fleetCopy}>
                  {heading}
                  {intro}
                </div>
                <Ctas cta={section.cta as CtaData} secondary={section.secondaryCta as CtaData} />
              </div>
              <div className={`${styles.fleetCards} ${styles.stagger}`}>{cards}</div>
            </div>
          ) : split ? (
            <div className={styles.splitHead}>
              <div className={styles.stack}>
                {heading}
                {intro}
              </div>
              <Ctas cta={section.cta as CtaData} secondary={section.secondaryCta as CtaData} />
              <div className={styles.full}>{cardLayout}</div>
            </div>
          ) : brief ? (
            <div className={styles.mission}>
              {collage}
              <div className={styles.missionCopy}>
                {cardLayout}
                <Ctas className={styles.missionCta} cta={section.cta as CtaData} secondary={section.secondaryCta as CtaData} />
              </div>
            </div>
          ) : gallery ? (
            <div className={`${styles.galleryStrip} ${styles.stagger}`}>
              {photos.length > 0
                ? photos.map((photo) => (
                    <img key={String(photo.imageSrc)} src={String(photo.imageSrc)} alt={photo.imageAlt || ""} />
                  ))
                : cardLayout}
            </div>
          ) : (
            <div className={styles.stack}>
              <div
                className={
                  catalog
                    ? `${styles.stack} ${styles.center} ${styles.catalogCopy}`
                    : centered
                      ? `${styles.stack} ${styles.center}`
                      : styles.stack
                }
              >
                {heading}
                {intro}
                {industries ? null : (
                  <Ctas cta={section.cta as CtaData} secondary={section.secondaryCta as CtaData} />
                )}
              </div>
              {cardLayout}
            </div>
          )}
        </Section>
      </Block>
    );
  }

  if (section.__component === "sections.steps") {
    return (
      <Block key={index} id={id}>
        <Section
          width={section.anchor === "proceso" ? "page" : "default"}
          className={
            section.anchor === "proceso" || section.anchor === "trayectoria" || section.anchor === "valores"
              ? styles.stepsSection
              : undefined
          }
        >
          <Steps
            kicker={section.kicker as string}
            kickerTone={section.kickerTone === "grafito" ? "grafito" : "naranjo"}
            heading={section.heading as string}
            intro={section.intro as string}
            columns={section.columns === "2" ? 2 : 3}
            variant={section.anchor === "trayectoria" ? "display" : section.anchor === "proceso" ? "lead" : "section"}
            items={asArray(section.items)}
          />
        </Section>
      </Block>
    );
  }

  if (section.__component === "sections.split") {
    const tone = toneOf(section.tone);
    const onDark = tone === "navy" || tone === "grafito";
    const youtubeId = section.youtubeId ? String(section.youtubeId) : "";
    const celebration = Boolean(youtubeId) || section.anchor === "celebracion";
    const play = String(section.imageSrc || "").includes("flota-obra");
    const operators = section.anchor === "operadores";
    const partnerLogos = operators && String(section.imageSrc || "").includes("finning");
    const image = youtubeId ? (
      <YouTubeEmbed
        videoId={youtubeId}
        title={String(section.heading || "Video Río Claro")}
        start={typeof section.youtubeStart === "number" ? section.youtubeStart : 2}
        className={styles.celebrationVideo}
      />
    ) : section.imageSrc ? (
      <div className={play ? styles.playShot : partnerLogos ? styles.partnerLogos : undefined}>
        <MediaImage
          src={String(section.imageSrc)}
          alt={String(section.imageAlt || "")}
          aspect="photo"
          className={partnerLogos ? styles.partnerMedia : styles.media}
          videoSrc={(section.videoSrc as string) || undefined}
        />
        {play ? (
          <span className={styles.play} aria-hidden>
            <svg viewBox="0 0 24 24">
              <path d="M9 7 L17 12 L9 17 Z" />
            </svg>
          </span>
        ) : null}
      </div>
    ) : null;
    const ficha = section.asideHref === "#ficha"
      ? JSON.stringify({
          title: section.asideTitle,
          description: section.asideBody,
          eyebrow: section.asideEyebrow,
          imageSrc: section.asideImage,
          specs: section.asideSpecs,
        })
      : undefined;
    const years = Boolean(section.videoSrc) && !youtubeId;
    const equip = section.anchor === "equipamiento";
    const flota = String(section.imageSrc || "").includes("flota-obra");
    const copy = (
      <div className={styles.stack}>
        {section.kicker ? (
          <Text variant="kicker" className={operators ? styles.fieldKicker : undefined}>
            {String(section.kicker)}
          </Text>
        ) : null}
        {years ? (
          <span className={styles.mark} aria-hidden>
            <svg viewBox="0 0 32 32">
              <path d="M16 4 L26 9 V16 C26 22 21 26 16 28 C11 26 6 22 6 16 V9 Z" />
              <path d="M12 16 L15 19 L21 12" />
            </svg>
          </span>
        ) : null}
        {section.heading ? (
          <Heading
            as="h2"
            size="h2"
            tone={onDark || celebration ? "blanco" : years || operators ? "azul" : "grafito"}
            className={
              celebration
                ? styles.celebrationTitle
                : onDark
                  ? styles.navyTitle
                  : years
                    ? styles.yearsTitle
                    : equip
                      ? styles.equipTitle
                      : operators
                        ? styles.operatorTitle
                        : undefined
            }
          >
            {String(section.heading).split("\n").map((line, lineIndex) => (
              <span key={`${lineIndex}-${line}`}>
                {lineIndex > 0 ? (
                  <>
                    {" "}
                    <br className={styles.deskBreak} />
                  </>
                ) : null}
                {line.split("||").map((chunk, chunkIndex) => (
                  <span key={`${lineIndex}-${chunkIndex}`}>
                    {chunkIndex > 0 ? (
                      <>
                        {" "}
                        <br className={styles.mobileBreak} />
                      </>
                    ) : null}
                    {chunk.split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) =>
                      part.startsWith("**") ? (
                        <strong key={`${lineIndex}-${chunkIndex}-${partIndex}`}>{part.slice(2, -2)}</strong>
                      ) : (
                        part
                      ),
                    )}
                  </span>
                ))}
              </span>
            ))}
          </Heading>
        ) : null}
        {section.body ? (
          <Text
            className={onDark ? styles.navyLead : equip ? styles.equipLead : operators ? styles.operatorLead : undefined}
            tone={onDark ? "blanco" : undefined}
          >
            {String(section.body)}
          </Text>
        ) : null}
        {section.cta ? <Ctas cta={section.cta as CtaData} /> : null}
        {asArray<{ text: string }>(section.bullets).length > 0 ? (
          <ul className={styles.bullets}>
            {asArray<{ text: string }>(section.bullets).map((item) => (
              <li key={item.text}>{item.text}</li>
            ))}
          </ul>
        ) : null}
      </div>
    );
    const aside = section.asideTitle ? (
      <aside className={styles.aside}>
        {section.asideEyebrow ? <span className={styles.asideEyebrow}>{String(section.asideEyebrow)}</span> : null}
        <h3>{String(section.asideTitle)}</h3>
        {section.asideBody ? <p>{String(section.asideBody)}</p> : null}
        {section.asideAction ? (
          <Button href={String(section.asideHref || "#cotizar")} variant="lima" withArrow={false} dataFicha={ficha}>
            {String(section.asideAction)}
          </Button>
        ) : null}
      </aside>
    ) : (
      image
    );

    return (
      <Block key={index} id={id}>
        <Section
          tone={tone}
          width={years || equip || celebration || operators ? "page" : "default"}
          className={
            celebration
              ? styles.celebrationSection
              : years
                ? styles.yearsSection
                : equip
                  ? styles.equipSection
                  : operators
                    ? styles.operatorsSection
                    : undefined
          }
        >
          <div
            className={[
              section.imageSide === "left" ? `${styles.split} ${styles.splitReverse}` : styles.split,
              years ? styles.years : "",
              celebration ? styles.celebration : "",
              equip ? styles.equip : "",
              operators ? styles.operators : "",
              flota ? styles.flotaSplit : "",
            ].filter(Boolean).join(" ")}
          >
            {copy}
            {section.asideTitle ? (
              <div className={styles.stack}>
                {image}
                {aside}
              </div>
            ) : (
              aside
            )}
          </div>
        </Section>
      </Block>
    );
  }

  if (section.__component === "sections.media-block" && section.imageSrc) {
    return (
      <Block key={index} id={id}>
        <Section
          width={section.anchor === "galeria-wide" ? "page" : "default"}
          className={section.anchor === "galeria-wide" ? styles.galleryWideSection : undefined}
        >
          <MediaImage
            src={String(section.imageSrc)}
            alt={String(section.alt || section.caption || "")}
            aspect="wide"
            className={section.anchor === "galeria-wide" ? styles.galleryWide : styles.media}
          />
        </Section>
      </Block>
    );
  }

  if (section.__component === "sections.case-list") {
    return (
      <Block key={index} id={id}>
        <Section width="wide">
          <CaseList
            heading={section.heading as string}
            intro={section.intro as string}
            items={asArray<CaseItem & { photos?: { imageSrc?: string; imageAlt?: string }[] }>(section.items).map(
              (item) => ({
                ...item,
                photos: asArray<{ imageSrc?: string; imageAlt?: string }>(item.photos)
                  .filter((photo) => photo.imageSrc)
                  .map((photo) => ({ src: String(photo.imageSrc), alt: photo.imageAlt || "" })),
              }),
            )}
          />
        </Section>
      </Block>
    );
  }

  if (section.__component === "sections.testimonials") {
    const tone = section.tone === "navy" ? "navy" : "light";
    return (
      <Block key={index} id={id}>
        <Section
          tone={tone === "navy" ? "navy" : "light"}
          width={tone === "light" ? "wide" : "default"}
          className={styles.testimonialsSection}
        >
          <Testimonials
            heading={section.heading as string}
            intro={section.intro as string}
            tone={tone}
            items={asArray(section.items)}
          />
        </Section>
      </Block>
    );
  }

  if (section.__component === "sections.cta-banner") {
    const tone = toneOf(section.tone);
    const onDark = tone === "navy" || tone === "grafito";
    const heading = String(section.heading || "");
    const ejecucion = section.anchor === "ejecucion";
    const nivel = section.anchor === "nivel";
    const questionCta =
      section.anchor === "cierre" ||
      section.anchor === "nivel" ||
      section.anchor === "contacto" ||
      Boolean(section.accentTitle);
    const preFooter =
      section.anchor === "cierre" || section.anchor === "nivel" || Boolean(section.accentTitle);
    const sectionClass = [
      ejecucion ? styles.ctaEjecucion : "",
      preFooter || section.anchor === "contacto" ? styles.ctaPreFooter : "",
      nivel ? styles.ctaNivel : "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <Block key={index} id={id}>
        <Section tone={tone} className={sectionClass || undefined} contained={!questionCta}>
          {questionCta ? (
            <Container width="default">
              <div className={`${styles.stack} ${styles.center}`}>
                <Heading
                  as="h2"
                  size={section.accentTitle || heading.length > 80 ? "h3" : "h2"}
                  tone={onDark ? "blanco" : section.accentTitle ? "azul" : "grafito"}
                  accent={section.accentTitle as string}
                  className={
                    onDark
                      ? styles.navyBanner
                      : section.accentTitle
                        ? styles.bannerTitle
                        : section.anchor === "contacto"
                          ? styles.ctaDisplay
                          : section.anchor === "cierre"
                            ? styles.ctaMedium
                            : undefined
                  }
                >
                  {heading}
                </Heading>
                {section.description ? (
                  <Text
                    className={
                      section.anchor === "contacto" || section.anchor === "cierre" ? styles.ctaLead : undefined
                    }
                    tone={onDark ? "blanco" : undefined}
                  >
                    {String(section.description)}
                  </Text>
                ) : null}
                {section.anchor === "contacto" ? (
                  <ContactBand
                    phone={settings?.phone}
                    whatsappNumber={settings?.whatsappNumber}
                    whatsappMessage={settings?.whatsappMessage}
                    address={settings?.address}
                  />
                ) : (
                  <Ctas
                    className={section.anchor === "cierre" ? styles.ctaWide : undefined}
                    cta={section.cta as CtaData}
                    secondary={section.secondaryCta as CtaData}
                  />
                )}
              </div>
            </Container>
          ) : (
            <div className={`${styles.stack} ${styles.center}`}>
              <Heading
                as="h2"
                size={heading.length > 80 ? "h3" : "h2"}
                tone={onDark ? "blanco" : "grafito"}
                className={onDark ? styles.navyBanner : ejecucion ? styles.ctaSentence : undefined}
              >
                {heading}
              </Heading>
              {section.description ? (
                <Text tone={onDark ? "blanco" : undefined}>{String(section.description)}</Text>
              ) : null}
              <Ctas cta={section.cta as CtaData} secondary={section.secondaryCta as CtaData} />
            </div>
          )}
        </Section>
      </Block>
    );
  }

  return null;
}

export function PageSections({ page, settings }: { page: Page; settings?: SiteSetting }) {
  const sections = (page.sections || []) as SectionData[];
  return (
    <>
      {sections.map((section, index) => (
        <Reveal key={`${section.__component}-${index}`} immediate={index === 0}>
          {renderSection(section, index, settings)}
        </Reveal>
      ))}
    </>
  );
}
