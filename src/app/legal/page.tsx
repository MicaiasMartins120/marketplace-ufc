import type { Metadata } from "next";
import { LegalScreen } from "@/components/legal-screen";
import { serverApiFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Termos e privacidade | Marketplace UFC",
};

type LegalDocument = {
  version: string;
  updated_at: string;
  sections: Array<{
    title: string;
    content: string;
  }>;
};

export default async function LegalPage() {
  const [terms, privacy] = await Promise.all([
    serverApiFetch<LegalDocument>("/api/legal/terms"),
    serverApiFetch<LegalDocument>("/api/legal/privacy-policy"),
  ]);

  return <LegalScreen terms={terms} privacy={privacy} />;
}
