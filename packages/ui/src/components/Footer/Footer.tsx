import type { NavItem } from "../../lib/types";
import { BrandMark } from "../BrandMark/BrandMark";
import { Container } from "../Container/Container";
import { Logo } from "../Logo/Logo";
import styles from "./Footer.module.css";

export type FooterProps = {
  summary?: string;
  phone?: string;
  phoneHref?: string;
  email?: string;
  navItems?: NavItem[];
  serviceLinks?: NavItem[];
  socialLinks?: NavItem[];
};

function SocialIcon({ label }: { label: string }) {
  const name = label.toLowerCase();
  if (name.includes("instagram")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M3.81378 0.885254C3.03702 0.885254 2.29206 1.19374 1.74271 1.74289C1.19335 2.29203 0.884576 3.03687 0.884277 3.81363V11.6256C0.884277 12.4026 1.19292 13.1477 1.74231 13.6971C2.2917 14.2465 3.03683 14.5551 3.81378 14.5551H11.6258C12.4025 14.5548 13.1474 14.2461 13.6965 13.6967C14.2457 13.1473 14.5542 12.4024 14.5542 11.6256V3.81363C14.5539 3.03707 14.2452 2.2924 13.6961 1.74328C13.147 1.19417 12.4023 0.885552 11.6258 0.885254H3.81378ZM12.4684 3.81813C12.4684 4.04191 12.3795 4.25652 12.2213 4.41475C12.063 4.57298 11.8484 4.66188 11.6247 4.66188C11.4009 4.66188 11.1863 4.57298 11.028 4.41475C10.8698 4.25652 10.7809 4.04191 10.7809 3.81813C10.7809 3.59435 10.8698 3.37974 11.028 3.22151C11.1863 3.06327 11.4009 2.97438 11.6247 2.97438C11.8484 2.97438 12.063 3.06327 12.2213 3.22151C12.3795 3.37974 12.4684 3.59435 12.4684 3.81813ZM7.7209 5.37963C7.1003 5.37963 6.50511 5.62616 6.06627 6.065C5.62744 6.50383 5.3809 7.09902 5.3809 7.71963C5.3809 8.34024 5.62744 8.93542 6.06627 9.37426C6.50511 9.81309 7.1003 10.0596 7.7209 10.0596C8.34151 10.0596 8.9367 9.81309 9.37553 9.37426C9.81437 8.93542 10.0609 8.34024 10.0609 7.71963C10.0609 7.09902 9.81437 6.50383 9.37553 6.065C8.9367 5.62616 8.34151 5.37963 7.7209 5.37963ZM4.25478 7.71963C4.25478 6.80065 4.61984 5.91932 5.26965 5.2695C5.91947 4.61969 6.8008 4.25463 7.71978 4.25463C8.63875 4.25463 9.52009 4.61969 10.1699 5.2695C10.8197 5.91932 11.1848 6.80065 11.1848 7.71963C11.1848 8.6386 10.8197 9.51994 10.1699 10.1698C9.52009 10.8196 8.63875 11.1846 7.71978 11.1846C6.8008 11.1846 5.91947 10.8196 5.26965 10.1698C4.61984 9.51994 4.25478 8.6386 4.25478 7.71963Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (name.includes("youtube")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M22 12.2s0-3.2-.4-4.6a3 3 0 0 0-2.1-2.1C17.8 5 12 5 12 5s-5.8 0-7.5.5a3 3 0 0 0-2.1 2.1C2 9 2 12.2 2 12.2s0 3.2.4 4.6a3 3 0 0 0 2.1 2.1C6.2 19.4 12 19.4 12 19.4s5.8 0 7.5-.5a3 3 0 0 0 2.1-2.1c.4-1.4.4-4.6.4-4.6ZM10 15.5v-6.4l5.2 3.2L10 15.5Z"
        />
      </svg>
    );
  }
  // uiw_facebook.svg — solid mark from the brand PDF pack
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.7548 0H0.7452C0.33345 0 0 0.33345 0 0.7452V12.7548C0 13.1666 0.33345 13.5 0.7452 13.5H7.21035V8.27213H5.4513V6.23498H7.21035V4.73175C7.21035 2.98755 8.2755 2.0385 9.83138 2.0385C10.5766 2.0385 11.2165 2.09385 11.4035 2.11882V3.94133H10.3248C9.47835 3.94133 9.315 4.34363 9.315 4.93358V6.2343H11.3326L11.0693 8.27145H9.31433V13.5H12.7548C13.1666 13.5 13.5 13.1666 13.5 12.7548V0.7452C13.5 0.33345 13.1666 0 12.7548 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Footer({
  summary = "Soluciones de movimiento de tierra, infraestructura y arriendo de maquinaria pesada para un desarrollo más sostenible. La transformación nunca se detiene.",
  phone = "+56 9 0000 0000",
  phoneHref = "#cotizar",
  email = "contacto@rioclaromaquinarias.cl",
  navItems = [],
  serviceLinks = [],
  socialLinks = [],
}: FooterProps) {
  return (
    <footer className={styles.footer}>
      <BrandMark className={styles.mark} />
      <Container width="wide" className={styles.grid}>
        <div className={styles.brand}>
          <Logo tone="light" />
          <p>
            {summary.includes("La transformación nunca se detiene") ? (
              <>
                {summary.replace(/La transformación nunca se detiene\.?/, "").trim()}{" "}
                <span className={styles.tagline}>La transformación nunca se detiene.</span>
              </>
            ) : (
              summary
            )}
          </p>
        </div>
        <nav className={styles.links} aria-label="Pie de página">
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <nav className={styles.services} aria-label="Servicios">
          <ul>
            {serviceLinks.map((item) => (
              <li key={item.href + item.label}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.contact}>
          <p className={styles.label}>Contacto</p>
          <a className={styles.phone} href={phoneHref}>
            {phone}
          </a>
          <a className={styles.email} href={`mailto:${email}`}>
            {email.includes("@") ? (
              <>
                {email.slice(0, email.indexOf("@"))}
                <wbr />@{email.slice(email.indexOf("@") + 1)}
              </>
            ) : (
              email
            )}
          </a>
          <p className={styles.note}>¡Síguenos en las redes!</p>
          <div className={styles.social}>
            {socialLinks.map((item) => (
              <a key={item.label} href={item.href} aria-label={item.label} target="_blank" rel="noreferrer">
                <SocialIcon label={item.label} />
              </a>
            ))}
          </div>
        </div>
      </Container>
      <Container width="wide" className={styles.legal}>
        <p>© {new Date().getFullYear()} Río Claro Maquinarias. Todos los derechos reservados.</p>
        <p>Política de Privacidad · Términos de Servicio · Estándares de Seguridad</p>
      </Container>
    </footer>
  );
}
