import type { VendorSubmission } from "./vendor-store";

/**
 * Best-effort notifications. Failures are logged and never block a vendor
 * submission. Configure either a generic webhook, Resend, or both.
 */
export async function notifyVendorSubmission(submission: VendorSubmission) {
  const tasks: Promise<unknown>[] = [];

  const webhook = process.env.VENDOR_WEBHOOK_URL;
  if (webhook) {
    tasks.push(
      fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "vendor.enlistment.created",
          submission,
        }),
      }).catch((error) => {
        console.warn(
          `[vendors] webhook failed: ${
            error instanceof Error ? error.message : "unknown error"
          }`,
        );
      }),
    );
  }

  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.VENDOR_NOTIFY_EMAIL;
  const from = process.env.VENDOR_NOTIFY_FROM;
  if (resendKey && to && from) {
    tasks.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: `New vendor registration ${submission.reference}`,
          text: [
            `Reference: ${submission.reference}`,
            `Business: ${submission.businessName}`,
            `Contact: ${submission.contactPerson}`,
            `Phone: ${submission.phone}`,
            `Email: ${submission.email}`,
            `PAN/VAT: ${submission.panVat}`,
            `Category: ${submission.category}`,
            `Address: ${submission.address}`,
            `Experience: ${submission.experience}`,
          ].join("\n"),
        }),
      }).catch((error) => {
        console.warn(
          `[vendors] email failed: ${
            error instanceof Error ? error.message : "unknown error"
          }`,
        );
      }),
    );
  }

  await Promise.allSettled(tasks);
}
