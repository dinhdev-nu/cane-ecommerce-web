import type { ReactNode } from "react";
import styles from "./mobile-story.module.css";
export function MobileStory({
  title,
  kicker,
  children,
  tone = "cream",
  as: Tag = "h2",
  id,
}: {
  title?: string;
  kicker?: string;
  children: ReactNode;
  tone?: "cream" | "green" | "lime";
  as?: "h1" | "h2";
  id?: string;
}) {
  return (
    <section id={id} className={`${styles.story} ${styles[tone]}`}>
      {kicker ? <p className={styles.kicker}>{kicker}</p> : null}
      {title ? <Tag className={styles.title}>{title}</Tag> : null}
      {children}
    </section>
  );
}
