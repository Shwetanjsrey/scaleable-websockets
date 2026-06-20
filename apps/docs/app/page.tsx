import styles from "./page.module.css";

const PIPELINE = [
  "Next.js renders the chat client and owns the browser socket connection.",
  "Socket.IO receives messages in the Node.js gateway.",
  "Redis Pub/Sub broadcasts each message across server instances.",
  "Kafka stores the message stream for asynchronous processing.",
  "A consumer persists messages to PostgreSQL through Prisma.",
];

export default function Page(): JSX.Element {
  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>Project Notes</p>
        <h1>Scaleable Chat Architecture</h1>
        <p>
          A compact reference for the realtime messaging flow, built to make the
          system easy to explain, run, and extend.
        </p>
      </section>

      <section className={styles.grid}>
        {PIPELINE.map((step, index) => (
          <article className={styles.card} key={step}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <p>{step}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
