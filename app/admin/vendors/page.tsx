import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminSubmissions } from "@/components/admin/AdminSubmissions";
import {
  ADMIN_COOKIE,
  adminConfigured,
  verifyAdminToken,
} from "@/lib/admin-auth";
import { readVendors } from "@/lib/vendor-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vendor submissions",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const store = await cookies();
  const authed = verifyAdminToken(store.get(ADMIN_COOKIE)?.value);

  if (!authed) {
    const status = {
      user: Boolean(process.env.VENDOR_ADMIN_USER),
      password: Boolean(process.env.VENDOR_ADMIN_PASSWORD),
      session: Boolean(process.env.VENDOR_ADMIN_SESSION_SECRET),
    };
    return <AdminLogin configured={adminConfigured()} status={status} />;
  }

  const submissions = await readVendors();
  return <AdminSubmissions submissions={submissions} />;
}
