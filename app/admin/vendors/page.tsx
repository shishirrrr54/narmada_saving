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
    return <AdminLogin configured={adminConfigured()} />;
  }

  const submissions = await readVendors();
  return <AdminSubmissions submissions={submissions} />;
}
