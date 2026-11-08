"use client";

import { useState, type FormEvent } from "react";
import { RollingLabel } from "@/components/storefront/ui/rolling-label";
import styles from "./contact-hero.module.css";

export function ContactForm() {
  const [previewNotice, setPreviewNotice] = useState(false);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // UI preview only: never claim to send or clear a visitor’s message.
    setPreviewNotice(true);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label htmlFor="contact-email" className="sr-only">
        Your email
      </label>
      <input
        className={styles.field}
        id="contact-email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="YOUR BEST EMAIL"
        required
      />
      <label htmlFor="contact-message" className="sr-only">
        Your sweet idea
      </label>
      <textarea
        className={`${styles.field} ${styles.message}`}
        id="contact-message"
        name="message"
        placeholder="TELL US YOUR SWEET IDEA…"
        rows={2}
        required
      />
      <button className={styles.submit} type="submit" data-roll-trigger>
        <RollingLabel>SEND MESSAGE</RollingLabel>
      </button>
      {previewNotice && (
        <p className={styles.notice} role="status">
          Sending isn’t available yet. Please check back soon.
        </p>
      )}
    </form>
  );
}
