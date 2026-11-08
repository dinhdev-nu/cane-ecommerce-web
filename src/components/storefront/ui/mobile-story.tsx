import type { ReactNode } from "react";
import styles from "./mobile-story.module.css";
export function MobileStory({
  title,
  kicker,
  children,
  tone = "cream",
  as: Tag = "h2",
  id,
  className = "",
}: {
  title?: string;
  kicker?: string;
  children: ReactNode;
  tone?: "cream" | "green" | "lime";
  as?: "h1" | "h2";
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`${styles.story} ${styles[tone]} ${className}`}>
      {kicker ? (
        <p className={styles.kicker} data-motion="pop">
          {kicker}
        </p>
      ) : null}
      {title ? (
        <Tag className={styles.title} data-motion="pop">
          {title}
        </Tag>
      ) : null}
      {children}
    </section>
  );
}
