import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import {
  ADMIN_COOKIE,
  adminConfigured,
  verifyAdminToken,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Website administration",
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
    return <AdminLogin configured={adminConfigured()} purpose="website" status={status} />;
  }

  return <AdminDashboard />;
}
