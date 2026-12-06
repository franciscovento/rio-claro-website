import styles from "./ContactBand.module.css";

const ADDRESS_LINES = ["Villarrica", "La Araucanía", "Chile"];
const MAP_SRC =
  "https://www.google.com/maps?q=Villarrica,+La+Araucan%C3%ADa,+Chile&z=13&output=embed";

export function ContactBand() {
  return (
    <div className={styles.band}>
      <aside className={styles.aside}>
        <h3>¿Dónde nos encuentras?</h3>
        <p>Operamos desde la zona lacustre de La Araucanía, con base en Villarrica.</p>
        <address className={styles.address}>
          {ADDRESS_LINES.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </address>
      </aside>
      <div className={styles.map}>
        <iframe
          title="Mapa de Villarrica, Chile"
          src={MAP_SRC}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  );
}
