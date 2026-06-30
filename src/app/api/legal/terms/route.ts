import { ok } from "@/lib/api-response";

const TERMS_OF_USE = {
  version: "1.0.0",
  updated_at: "2026-01-01",
  sections: [
    {
      title: "1. Elegibilidade",
      content:
        "O uso é exclusivo para alunos matriculados na UFC com email @alu.ufc.br.",
    },
    {
      title: "2. Uso aceitável",
      content:
        "Proibido: produtos ilegais, fraudes, spam, múltiplas contas ou uso comercial não acadêmico.",
    },
    {
      title: "3. Anúncios",
      content:
        "Você é responsável pelo conteúdo. Anúncios falsos podem ser removidos e a conta banida.",
    },
    {
      title: "4. Transações",
      content:
        "As negociações ocorrem fora da plataforma. A plataforma não se responsabiliza por disputas.",
    },
    {
      title: "5. Propriedade intelectual",
      content:
        "Ao fazer upload de imagens, você declara possuir os direitos sobre elas.",
    },
    {
      title: "6. Moderação",
      content:
        "Admins podem remover anúncios e banir usuários para manter a integridade da plataforma.",
    },
    {
      title: "7. Disponibilidade",
      content: "O serviço é fornecido 'como está', sem garantias de uptime.",
    },
    {
      title: "8. Alterações",
      content:
        "Os Termos podem ser atualizados. O uso continuado implica aceitação.",
    },
  ],
};

export async function GET() {
  return ok(TERMS_OF_USE);
}
