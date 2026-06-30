import { ok } from "@/lib/api-response";

const PRIVACY_POLICY = {
  version: "1.0.0",
  updated_at: "2026-01-01",
  sections: [
    {
      title: "1. Dados coletados",
      content: "Coletamos: nome, email institucional (@alu.ufc.br), número de WhatsApp, foto de perfil (opcional), curso, campus, bio, endereço IP, logs de acesso e dados de anúncios.",
    },
    {
      title: "2. Finalidade",
      content: "Os dados são utilizados exclusivamente para: autenticação, identificação acadêmica, contato entre alunos, segurança da plataforma, prevenção de fraudes e moderação de anúncios.",
    },
    {
      title: "3. Compartilhamento",
      content: "Nenhum dado pessoal é vendido ou compartilhado com terceiros para fins comerciais. O número de WhatsApp não é exibido publicamente — ele é fornecido apenas quando o usuário clica em 'Entrar em contato'.",
    },
    {
      title: "4. Integrações externas",
      content: "Ao clicar em 'Entrar em contato', você será redirecionado ao WhatsApp, serviço de terceiros sujeito às políticas da Meta Platforms, Inc.",
    },
    {
      title: "5. Direitos do usuário (LGPD)",
      content: "Você pode: acessar seus dados (GET /api/users/me/export), corrigir informações (PATCH /api/users/me), excluir sua conta (DELETE /api/users/me) e solicitar esclarecimentos via contato da plataforma.",
    },
    {
      title: "6. Retenção de dados",
      content: "Contas excluídas têm seus dados removidos em até 30 dias. Logs anonimizados podem ser mantidos para fins de auditoria e segurança.",
    },
    {
      title: "7. Cookies",
      content: "Utilizamos apenas cookies estritamente necessários para autenticação e segurança de sessão. Não utilizamos trackers, analytics invasivos ou fingerprinting.",
    },
    {
      title: "8. Segurança",
      content: "Senhas são gerenciadas pelo Supabase Auth com hash seguro. Dados são protegidos por Row Level Security (RLS) no banco de dados. Comunicações são criptografadas via HTTPS.",
    },
    {
      title: "9. Contato",
      content: "Em caso de dúvidas sobre privacidade ou para exercer seus direitos, entre em contato pelo email da plataforma.",
    },
  ],
};

const TERMS_OF_USE = {
  version: "1.0.0",
  updated_at: "2026-01-01",
  sections: [
    {
      title: "1. Elegibilidade",
      content: "O uso da plataforma é exclusivo para alunos regularmente matriculados na Universidade Federal do Ceará (UFC), identificados pelo email institucional @alu.ufc.br.",
    },
    {
      title: "2. Uso aceitável",
      content: "É proibido: anunciar produtos ilegais, fraudar outros usuários, fazer spam, criar múltiplas contas, usar a plataforma para fins comerciais não acadêmicos ou tentar comprometer a segurança do sistema.",
    },
    {
      title: "3. Anúncios",
      content: "Você é responsável pelo conteúdo dos seus anúncios. Anúncios falsos, enganosos ou que violem estes Termos poderão ser removidos e a conta banida sem aviso prévio.",
    },
    {
      title: "4. Transações",
      content: "A plataforma é um canal de anúncios. As negociações ocorrem fora da plataforma (via WhatsApp). A plataforma não se responsabiliza por transações, pagamentos ou disputas entre usuários.",
    },
    {
      title: "5. Propriedade intelectual",
      content: "Ao fazer upload de imagens, você declara possuir os direitos sobre elas e concede à plataforma licença para exibi-las no contexto do anúncio.",
    },
    {
      title: "6. Moderação",
      content: "A equipe administrativa pode remover anúncios, banir usuários e tomar quaisquer medidas necessárias para manter a integridade da plataforma.",
    },
    {
      title: "7. Disponibilidade",
      content: "A plataforma é fornecida 'como está', sem garantias de disponibilidade contínua. Podemos alterar, suspender ou encerrar o serviço a qualquer momento.",
    },
    {
      title: "8. Alterações",
      content: "Estes Termos podem ser atualizados. O uso continuado da plataforma após mudanças implica aceitação dos novos Termos.",
    },
  ],
};

export async function GET() {
  return ok(PRIVACY_POLICY);
}
