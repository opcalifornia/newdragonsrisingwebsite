"use client";

import { useApiForm } from "@/hooks/use-api-form";
import { FormStatusMessage } from "@/components/ui/form-status-message";

export type LeadField = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  required?: boolean;
  options?: string[];
  autoComplete?: string;
  placeholder?: string;
};

/**
 * One form component for every "tell us about yourself" on the site. Each
 * posts to /api/contact, which stores the lead and emails the dojo.
 */
export function LeadForm({
  formType,
  idPrefix,
  fields,
  hidden,
  submitLabel,
  successText,
}: {
  formType: string;
  idPrefix: string;
  fields: LeadField[];
  hidden?: Record<string, string | boolean>;
  submitLabel: string;
  successText: string;
}) {
  const { status, submit } = useApiForm("/api/contact");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data: Record<string, unknown> = { formType, ...hidden };
    for (const field of fields) {
      const value = form.get(field.name);
      if (typeof value === "string" && value.trim() !== "") data[field.name] = value;
    }
    submit(data);
  }

  if (status === "success") {
    return <FormStatusMessage status={status} successText={successText} />;
  }

  const inputClass =
    "mt-1 w-full rounded-sm border border-surface-border bg-surface px-4 py-3 text-white placeholder:text-text-muted focus-visible:border-red-core";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`;
        return (
          <div key={field.name}>
            <label htmlFor={id} className="text-sm text-text-muted">
              {field.label}
              {!field.required && <span className="text-text-muted/60"> (optional)</span>}
            </label>
            {field.type === "textarea" ? (
              <textarea id={id} name={field.name} required={field.required} rows={4} placeholder={field.placeholder} className={inputClass} />
            ) : field.type === "select" ? (
              <select id={id} name={field.name} required={field.required} defaultValue="" className={inputClass}>
                <option value="" disabled>
                  Choose…
                </option>
                {field.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={id}
                name={field.name}
                type={field.type ?? "text"}
                required={field.required}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                className={inputClass}
              />
            )}
          </div>
        );
      })}

      <FormStatusMessage status={status} successText="" />

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-sm bg-red-core px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-press disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
