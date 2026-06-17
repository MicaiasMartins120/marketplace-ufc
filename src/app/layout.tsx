import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Marketplace UFC",
  description: "Compre, venda e troque produtos acadêmicos com alunos da UFC",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
