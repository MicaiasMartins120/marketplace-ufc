import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminScreen } from "@/components/admin-screen";
import { serverApiFetch } from "@/lib/server-api";
import type { ProductRecord, UserRecord } from "@/lib/marketplace";

export const metadata: Metadata = {
  title: "Admin | Marketplace UFC",
};

type AdminPayload = {
  users: UserRecord[];
  reports: Array<{
    id: string;
    created_at: string;
    reason: string;
    description: string | null;
    products: Pick<ProductRecord, "id" | "title" | "status"> | null;
    users?: Pick<UserRecord, "id" | "name" | "email"> | null;
  }>;
  products: ProductRecord[];
};

export default async function AdminPage() {
  let payload: AdminPayload;

  try {
    const [usersResponse, reportsResponse, productsResponse] = await Promise.all([
      serverApiFetch<{ users: UserRecord[] }>("/api/admin/users"),
      serverApiFetch<{ reports: AdminPayload["reports"] }>("/api/admin/reports"),
      serverApiFetch<{ products: ProductRecord[] }>("/api/admin/products"),
    ]);

    payload = {
      users: usersResponse.users,
      reports: reportsResponse.reports,
      products: productsResponse.products,
    };
  } catch {
    redirect("/login?next=/admin");
  }

  return <AdminScreen payload={payload} />;
}
