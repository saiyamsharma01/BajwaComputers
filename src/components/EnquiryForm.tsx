"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useId, useState } from "react";
import {
  isTurnstileClientEnabled,
  TurnstileWidget,
} from "@/components/security/TurnstileWidget";

interface EnquiryFormProps {
  sourceType: "contact" | "course" | "general";
  courseId?: string;
  defaultSubject?: string;
  heading?: string;
  submitLabel?: string;
}

export function EnquiryForm({
  sourceType,
  courseId,
  defaultSubject = "",
  heading,
  submitLabel = "Send Enquiry",
}: EnquiryFormProps) {
  const formId = useId();
  const [startedAt, setStartedAt] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const needsTurnstile = isTurnstileClientEnabled();

  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setFieldErrors({});

    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      source_type: sourceType,
      course_id: courseId || "",
      name: String(fd.get("name") || ""),
      email: String(fd.get("email") || ""),
      phone: String(fd.get("phone") || ""),
      subject: String(fd.get("subject") || defaultSubject || ""),
      message: String(fd.get("message") || ""),
      website: String(fd.get("website") || ""),
      started_at: startedAt,
      turnstile_token: turnstileToken || "",
    };

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok) {
        if (json.fieldErrors) setFieldErrors(json.fieldErrors);
        setError(json.error || "Unable to submit your enquiry. Please check your details.");
        return;
      }

      setSuccess(
        json.message ||
          "Thank you! Your enquiry has been received. Our team will contact you soon."
      );
      form.reset();
      setStartedAt(Date.now());
    } catch {
      setError("Network error. Please try again in a moment.");
    } finally {
      setSubmitting(false);
      setTurnstileResetKey((k) => k + 1);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={heading ? `${formId}-heading` : undefined}
      className="space-y-4"
      noValidate={false}
    >
      {heading && (
        <h2 id={`${formId}-heading`} className="font-display text-3xl text-primary">
          {heading}
        </h2>
      )}

      {/* Honeypot anti-spam field */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Website</label>
        <input
          id={`${formId}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${formId}-name`}
            className="text-sm font-medium text-ink"
          >
            Full Name <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            enterKeyHint="next"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? `${formId}-name-err` : undefined}
            className="min-h-[48px] border border-rule bg-white px-3.5 text-base text-ink transition-colors focus:border-primary focus:outline-none"
          />
          {fieldErrors.name && (
            <span id={`${formId}-name-err`} className="text-xs text-red-600">
              {fieldErrors.name}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${formId}-phone`}
            className="text-sm font-medium text-ink"
          >
            Phone / WhatsApp <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="next"
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? `${formId}-phone-err` : undefined}
            className="min-h-[48px] border border-rule bg-white px-3.5 text-base text-ink transition-colors focus:border-primary focus:outline-none"
          />
          {fieldErrors.phone && (
            <span id={`${formId}-phone-err`} className="text-xs text-red-600">
              {fieldErrors.phone}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`${formId}-email`}
          className="text-sm font-medium text-ink"
        >
          Email <span className="text-xs font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id={`${formId}-email`}
          name="email"
          type="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? `${formId}-email-err` : undefined}
          className="min-h-[48px] border border-rule bg-white px-3.5 text-base text-ink transition-colors focus:border-primary focus:outline-none"
        />
        {fieldErrors.email && (
          <span id={`${formId}-email-err`} className="text-xs text-red-600">
            {fieldErrors.email}
          </span>
        )}
      </div>

      {sourceType !== "course" && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${formId}-subject`}
            className="text-sm font-medium text-ink"
          >
            Subject
          </label>
          <input
            id={`${formId}-subject`}
            name="subject"
            type="text"
            defaultValue={defaultSubject}
            maxLength={160}
            enterKeyHint="next"
            className="min-h-[48px] border border-rule bg-white px-3.5 text-base text-ink transition-colors focus:border-primary focus:outline-none"
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`${formId}-message`}
          className="text-sm font-medium text-ink"
        >
          Message <span className="text-red-600" aria-hidden="true">*</span>
        </label>
        <textarea
          id={`${formId}-message`}
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? `${formId}-msg-err` : undefined}
          className="border border-rule bg-white px-3.5 py-3 text-base text-ink transition-colors focus:border-primary focus:outline-none"
        />
        {fieldErrors.message && (
          <span id={`${formId}-msg-err`} className="text-xs text-red-600">
            {fieldErrors.message}
          </span>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      <TurnstileWidget
        action="enquiry"
        resetKey={turnstileResetKey}
        onToken={setTurnstileToken}
      />

      <button
        type="submit"
        disabled={submitting || (needsTurnstile && !turnstileToken)}
        className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 bg-primary px-7 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent disabled:opacity-60 sm:w-auto"
      >
        {submitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        <span>{submitting ? "Sending..." : submitLabel}</span>
      </button>
    </form>
  );
}
