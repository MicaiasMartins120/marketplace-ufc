import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CreateProductScreen } from "@/components/create-product-screen";
import { serverApiFetch } from "@/lib/server-api";
import type { CategoryRecord } from "@/lib/marketplace";

export const metadata: Metadata = {
  title: "Criar anuncio | Marketplace UFC",
};

export default async function CreateProductPage() {
  try {
    await serverApiFetch("/api/auth/me");
  } catch {
    redirect("/login?next=/create-product");
  }

  const categories = await serverApiFetch<CategoryRecord[]>("/api/categories");
  return <CreateProductScreen categories={categories} />;
}
