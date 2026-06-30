import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth-screen";

export const metadata: Metadata = {
  title: "Acesso | Marketplace UFC",
};

export default async function AuthPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string; next?: string }>;
}) {
  const resolved = (await searchParams) ?? {};
  return <AuthScreen tab={resolved.tab === "register" ? "register" : "login"} next={resolved.next ?? "/profile"} />;
}
