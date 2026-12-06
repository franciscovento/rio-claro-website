import { Heading } from "../Heading/Heading";
import styles from "./Testimonials.module.css";

export type TestimonialItem = {
  quote: string;
  name: string;
  role?: string;
  imageSrc?: string;
};

export type TestimonialsProps = {
  id?: string;
  heading?: string;
  intro?: string;
  tone?: "light" | "navy";
  items: TestimonialItem[];
};

function splitRole(role?: string) {
  if (!role) return { title: undefined, service: undefined };
  const parts = role.split(/\.\s*Servicio contratado:\s*/i);
  if (parts.length < 2) return { title: role, service: undefined };
  return { title: parts[0], service: `Servicio contratado: ${parts.slice(1).join(" ")}` };
}

export function Testimonials({
  id,
  heading,
  intro,
  tone = "light",
  items,
}: TestimonialsProps) {
  return (
    <div id={id} className={tone === "navy" ? styles.navy : styles.light}>
      {heading ? (
        <Heading as="h2" size="h3" tone={tone === "navy" ? "blanco" : "azul"} className={styles.sectionTitle}>
          {heading}
        </Heading>
      ) : null}
      {intro ? <p className={styles.intro}>{intro}</p> : null}
      <div data-stagger="" className={styles.grid}>
        {items.map((item) => {
          const person = splitRole(item.role);
          return (
            <figure key={item.name} className={styles.card}>
              <div className={styles.stars} aria-label="5 de 5">
                {Array.from({ length: 5 }, (_, star) => (
                  <svg key={star} viewBox="0 0 24 24" aria-hidden>
                    <path d="M12 2.4 14.7 8.6 21.4 9.4 16.5 14l1.3 6.7L12 17.4 6.2 20.7 7.5 14 2.6 9.4 9.3 8.6Z" />
                  </svg>
                ))}
              </div>
              <blockquote>“{item.quote}”</blockquote>
              <figcaption>
                {item.imageSrc ? (
                  <img className={styles.avatar} src={item.imageSrc} alt="" />
                ) : (
                  <span className={styles.avatar} aria-hidden />
                )}
                <span className={styles.person}>
                  <strong>{item.name}</strong>
                  {person.title ? <span>{person.title}</span> : null}
                  {person.service ? <span className={styles.service}>{person.service}</span> : null}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
