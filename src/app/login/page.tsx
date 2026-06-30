import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth-screen";

export const metadata: Metadata = {
  title: "Entrar | Marketplace UFC",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ next?: string }>;
}) {
  const resolved = (await searchParams) ?? {};
  return <AuthScreen tab="login" next={resolved.next ?? "/products"} />;
}
