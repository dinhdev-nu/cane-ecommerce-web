"use client";

import { useState, type FormEvent } from "react";
import { RollingLabel } from "@/components/storefront/ui/rolling-label";
import { useLocaleDraft } from "@/components/storefront/locale";
import type { ContactFormCopy } from "./contact-copy";
import styles from "./contact-hero.module.css";

export function ContactForm({ copy }: { copy: ContactFormCopy }) {
  const [previewNotice, setPreviewNotice] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  useLocaleDraft(hasDraft ? "contact" : null);

  function handleInput(event: FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)
      field.setCustomValidity("");
    const data = new FormData(event.currentTarget);
    setHasDraft(Boolean(data.get("email") || data.get("message")));
    setPreviewNotice(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // UI preview only: never claim to send or clear a visitor’s message.
    setPreviewNotice(true);
  }

  return (
    <form className={styles.form} onInput={handleInput} onSubmit={handleSubmit}>
      <label htmlFor="contact-email" className="sr-only">
        {copy.email}
      </label>
      <input
        className={styles.field}
        id="contact-email"
        name="email"
        type="email"
        autoComplete="email"
        onInvalid={({ currentTarget }) =>
          currentTarget.setCustomValidity(
            currentTarget.validity.valueMissing ? copy.emailRequired : copy.emailInvalid,
          )
        }
        placeholder={copy.emailPlaceholder}
        required
      />
      <label htmlFor="contact-message" className="sr-only">
        {copy.message}
      </label>
      <textarea
        className={`${styles.field} ${styles.message}`}
        id="contact-message"
        name="message"
        onInvalid={({ currentTarget }) => currentTarget.setCustomValidity(copy.messageRequired)}
        placeholder={copy.messagePlaceholder}
        rows={2}
        required
      />
      <button className={styles.submit} type="submit" data-roll-trigger>
        <RollingLabel>{copy.submit}</RollingLabel>
      </button>
      {previewNotice && (
        <p className={styles.notice} role="status">
          {copy.previewNotice}
        </p>
      )}
    </form>
  );
}
