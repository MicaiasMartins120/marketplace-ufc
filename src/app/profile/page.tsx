import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileScreen } from "@/components/profile-screen";
import { serverApiFetch } from "@/lib/server-api";
import type { Product, User } from "@/types";

export const metadata: Metadata = {
  title: "Meu perfil | Marketplace UFC",
};

type ExportPayload = {
  exported_at: string;
  profile: User;
  products: Product[];
  favorites: Array<{
    id: string;
    created_at: string;
    products: Product | null;
  }>;
  reports: Array<{
    id: string;
    created_at: string;
    reason: string;
    description: string | null;
    products: Pick<Product, "id" | "title" | "status"> | null;
  }>;
};

export default async function ProfilePage() {
  let payload: ExportPayload;

  try {
    payload = await serverApiFetch<ExportPayload>("/api/users/me/export");
  } catch {
    redirect("/login?next=/profile");
  }

  return <ProfileScreen payload={payload} />;
}
