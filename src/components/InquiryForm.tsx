"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  EMPTY_INQUIRY,
  buildInquiryPayload,
  hasErrors,
  normalizeInquiry,
  validateInquiry,
  type InquiryErrors,
  type InquiryField,
  type InquiryInput,
} from "@/lib/inquiry";

type SubmitStatus = "idle" | "sending" | "success" | "error";

interface InquiryFormProps {
  /** Pre-fills the model field, e.g. "SC-004" from a model detail page. */
  initialProduct?: string;
  sourcePage?: string;
}

export function InquiryForm({ initialProduct = "", sourcePage }: InquiryFormProps) {
  const { lang, t } = useLanguage();
  const uid = useId();
  const [values, setValues] = useState<InquiryInput>(() => ({
    ...EMPTY_INQUIRY,
    models: initialProduct.trim(),
  }));
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");

  function fieldId(field: InquiryField) {
    return `${uid}-${field}`;
  }

  function errorText(field: InquiryField): string | null {
    const error = errors[field];
    if (error === "required") return t.contact.requiredError;
    if (error === "email") return t.contact.emailError;
    return null;
  }

  function updateField(field: InquiryField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
    if (status === "error" || status === "success") setStatus("idle");
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    updateField(event.target.name as InquiryField, event.target.value);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeInquiry(values);
    const nextErrors = validateInquiry(normalized);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      setStatus("idle");
      const firstInvalid = (["name", "email", "message"] as const).find((key) => nextErrors[key]);
      if (firstInvalid) {
        document.getElementById(fieldId(firstInvalid))?.focus();
      }
      return;
    }

    setStatus("sending");
    const interestIndex = Number(values.interest);
    const interestLabel =
      values.interest !== "" && Number.isInteger(interestIndex)
        ? t.contact.fields.interestOptions[interestIndex] ?? ""
        : "";

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          buildInquiryPayload(
            { ...normalized, interest: interestLabel },
            {
              language: lang,
              sourcePage: sourcePage ?? window.location.pathname,
            },
          ),
        ),
      });

      let data: unknown = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      const confirmed =
        response.ok && Boolean(data) && (data as { ok?: boolean }).ok === true;
      if (!confirmed) {
        throw new Error("Inquiry was not confirmed by the server");
      }

      setStatus("success");
      setErrors({});
      setValues(EMPTY_INQUIRY);
    } catch {
      setStatus("error");
    }
  }

  const sending = status === "sending";

  return (
    <form className="inquiry-form" onSubmit={handleSubmit} noValidate aria-busy={sending}>
      <p className="form-note">{t.contact.formNote}</p>
      <p className="form-required-note">{t.contact.fieldsNote}</p>

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor={fieldId("name")}>
            {t.contact.fields.name} <span aria-hidden="true">*</span>
          </label>
          <input
            id={fieldId("name")}
            name="name"
            type="text"
            autoComplete="name"
            placeholder={t.contact.fields.namePlaceholder}
            value={values.name}
            onChange={handleChange}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${fieldId("name")}-error` : undefined}
          />
          {errorText("name") && (
            <p className="field-error" id={`${fieldId("name")}-error`}>
              {errorText("name")}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={fieldId("company")}>{t.contact.fields.company}</label>
          <input
            id={fieldId("company")}
            name="company"
            type="text"
            autoComplete="organization"
            placeholder={t.contact.fields.companyPlaceholder}
            value={values.company}
            onChange={handleChange}
          />
        </div>

        <div className="form-field">
          <label htmlFor={fieldId("email")}>
            {t.contact.fields.email} <span aria-hidden="true">*</span>
          </label>
          <input
            id={fieldId("email")}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t.contact.fields.emailPlaceholder}
            value={values.email}
            onChange={handleChange}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${fieldId("email")}-error` : undefined}
          />
          {errorText("email") && (
            <p className="field-error" id={`${fieldId("email")}-error`}>
              {errorText("email")}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={fieldId("country")}>{t.contact.fields.country}</label>
          <input
            id={fieldId("country")}
            name="country"
            type="text"
            autoComplete="country-name"
            placeholder={t.contact.fields.countryPlaceholder}
            value={values.country}
            onChange={handleChange}
          />
        </div>

        <div className="form-field">
          <label htmlFor={fieldId("interest")}>{t.contact.fields.interest}</label>
          <select
            id={fieldId("interest")}
            name="interest"
            value={values.interest}
            onChange={handleChange}
          >
            <option value="">{t.contact.fields.interestPlaceholder}</option>
            {t.contact.fields.interestOptions.map((option, index) => (
              <option key={option} value={String(index)}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor={fieldId("models")}>{t.contact.fields.models}</label>
          <input
            id={fieldId("models")}
            name="models"
            type="text"
            placeholder={t.contact.fields.modelsPlaceholder}
            value={values.models}
            onChange={handleChange}
          />
        </div>

        <div className="form-field form-field-full">
          <label htmlFor={fieldId("quantity")}>{t.contact.fields.quantity}</label>
          <input
            id={fieldId("quantity")}
            name="quantity"
            type="text"
            placeholder={t.contact.fields.quantityPlaceholder}
            value={values.quantity}
            onChange={handleChange}
          />
        </div>

        <div className="form-field form-field-full">
          <label htmlFor={fieldId("message")}>
            {t.contact.fields.message} <span aria-hidden="true">*</span>
          </label>
          <textarea
            id={fieldId("message")}
            name="message"
            rows={5}
            placeholder={t.contact.fields.messagePlaceholder}
            value={values.message}
            onChange={handleChange}
            required
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? `${fieldId("message")}-error` : undefined}
          />
          {errorText("message") && (
            <p className="field-error" id={`${fieldId("message")}-error`}>
              {errorText("message")}
            </p>
          )}
        </div>
      </div>

      <div className="form-footer">
        <button className="button button-primary" type="submit" disabled={sending}>
          {sending ? t.contact.sending : t.contact.submit}
        </button>
        <p className="form-privacy">{t.contact.privacyNote}</p>
      </div>

      {status === "success" && (
        <div className="form-status form-status-success" role="status">
          <p className="form-status-title">{t.contact.successTitle}</p>
          <p>{t.contact.successBody}</p>
        </div>
      )}
      {status === "error" && (
        <div className="form-status form-status-error" role="alert">
          <p className="form-status-title">{t.contact.errorTitle}</p>
          <p>{t.contact.errorBody}</p>
        </div>
      )}
    </form>
  );
}
