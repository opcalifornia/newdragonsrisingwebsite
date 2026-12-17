import type { FormStatus } from "@/hooks/use-api-form";
import { siteConfig } from "@/lib/site-config";

export function FormStatusMessage({
  status,
  successText,
}: {
  status: FormStatus;
  successText: string;
}) {
  if (status === "success") {
    return (
      <div className="rounded-sm border border-dashed border-red-core/50 bg-red-core/5 p-4 text-sm text-white">
        {successText}
      </div>
    );
  }
  if (status === "not_configured") {
    return (
      <div className="rounded-sm border border-dashed border-surface-border p-4 text-sm text-text-muted" role="alert">
        This form can&rsquo;t be received right now. Please call {siteConfig.contact.phone} or
        email {siteConfig.contact.email} instead.
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="rounded-sm border border-dashed border-red-core/50 bg-red-core/5 p-4 text-sm text-text-body">
        Something went wrong sending this. Please try again or call{" "}
        {siteConfig.contact.phone}.
      </div>
    );
  }
  return null;
}
