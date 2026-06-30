import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth-screen";

export const metadata: Metadata = {
  title: "Cadastrar | Marketplace UFC",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams?: Promise<{ next?: string }>;
}) {
  const resolved = (await searchParams) ?? {};
  return <AuthScreen tab="register" next={resolved.next ?? "/products"} />;
}
