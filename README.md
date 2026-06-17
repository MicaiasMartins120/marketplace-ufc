# Marketplace Universitário UFC

Plataforma web para alunos da UFC venderem, trocarem e anunciarem produtos acadêmicos.

## Stack

- **Framework**: Next.js 16 (App Router)
- **Banco/Auth/Storage**: Supabase (PostgreSQL + Auth + Storage + RLS)
- **Validação**: Zod
- **Linguagem**: TypeScript

---

## Configuração

### 1. Clone e instale as dependências

```bash
git clone <repo>
cd marketplace-ufc
npm install
```

### 2. Configure as variáveis de ambiente

```bash
cp .env.local.example .env.local
```

Preencha `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Configure o banco de dados

Acesse o **Supabase SQL Editor** e execute:

```
supabase/schema.sql
```

Isso cria:
- Tabelas: `users`, `products`, `product_images`, `categories`, `favorites`, `reports`
- Enums, índices e triggers de `updated_at`
- Políticas de Row Level Security (RLS)
- Buckets de Storage: `products` e `avatars`

### 4. Configure o Supabase Auth

No painel do Supabase:
- **Authentication → URL Configuration → Site URL**: `http://localhost:3000`
- **Authentication → URL Configuration → Redirect URLs**: adicione `http://localhost:3000/auth/callback`

### 5. Rode o servidor de desenvolvimento

```bash
npm run dev
```

Acesse: `http://localhost:3000`

---

## Estrutura do projeto

```
src/
├── app/
│   ├── api/
│   │   ├── auth/           # register, login, logout, me, reset-password
│   │   ├── products/       # CRUD + sold/pause/activate/contact
│   │   ├── users/          # perfil + exportação LGPD
│   │   ├── favorites/      # salvar/remover/listar
│   │   ├── reports/        # denúncias
│   │   ├── categories/     # listagem pública
│   │   ├── uploads/        # upload de imagens (Supabase Storage)
│   │   ├── admin/          # usuários, produtos, denúncias, ban
│   │   └── legal/          # política de privacidade, termos
│   ├── auth/callback/      # redirect pós-confirmação de email
│   └── ...                 # páginas (a implementar)
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts       # cliente browser
│   │   └── server.ts       # cliente servidor + admin
│   ├── auth.ts             # helpers de autenticação
│   ├── api-response.ts     # helpers de resposta HTTP padronizados
│   └── validations.ts      # schemas Zod
│
├── types/index.ts          # tipos TypeScript globais
└── proxy.ts                # proteção de rotas (JWT + admin)
```

---

## Rotas da API

### Auth
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Cadastro (valida @alu.ufc.br) |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Usuário atual |
| POST | `/api/auth/reset-password` | Solicitar reset de senha |

### Usuários
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/users/[id]` | Perfil público |
| PATCH | `/api/users/me` | Editar perfil |
| DELETE | `/api/users/me` | Excluir conta (LGPD) |
| GET | `/api/users/me/export` | Exportar dados (LGPD) |

### Produtos
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/products` | Listar (busca + filtros) |
| POST | `/api/products` | Criar anúncio |
| GET | `/api/products/[id]` | Detalhe |
| PATCH | `/api/products/[id]` | Editar |
| DELETE | `/api/products/[id]` | Excluir |
| PATCH | `/api/products/[id]/sold` | Marcar como vendido |
| PATCH | `/api/products/[id]/pause` | Pausar |
| PATCH | `/api/products/[id]/activate` | Reativar |
| GET | `/api/products/[id]/contact` | URL WhatsApp (autenticado) |

### Favoritos
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/favorites` | Listar favoritos |
| POST | `/api/favorites/[productId]` | Favoritar |
| DELETE | `/api/favorites/[productId]` | Desfavoritar |

### Outros
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/categories` | Categorias |
| POST | `/api/uploads/products` | Upload de imagens |
| POST | `/api/reports` | Denunciar anúncio |
| GET | `/api/reports/me` | Minhas denúncias |
| GET | `/api/legal/privacy-policy` | Política de privacidade |
| GET | `/api/legal/terms` | Termos de uso |

### Admin
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/admin/users` | Listar usuários |
| PATCH | `/api/admin/users/[id]/ban` | Banir usuário |
| GET | `/api/admin/products` | Listar produtos |
| DELETE | `/api/admin/products/[id]` | Remover produto |
| PATCH | `/api/admin/products/[id]` | Banir produto |
| GET | `/api/admin/reports` | Ver denúncias |

---

## Segurança

- Validação de email `@alu.ufc.br` no backend (nunca apenas no frontend)
- JWT via Supabase Auth com cookies httpOnly
- Row Level Security (RLS) em todas as tabelas
- WhatsApp nunca exposto em listagens públicas
- Headers HTTP de segurança (CSP, X-Frame-Options, etc.)
- Uploads validados por tipo (jpg/png/webp) e tamanho (max 5MB, max 6/produto)
- Checklist LGPD completo: exportação, exclusão cascata, política de privacidade, termos

---

## Próximos passos (Frontend)

- [ ] Página de listagem `/products` com busca e filtros
- [ ] Página de detalhe `/products/[id]`
- [ ] Formulário de cadastro `/register`
- [ ] Login `/login`
- [ ] Perfil `/profile`
- [ ] Criar anúncio `/create-product`
- [ ] Painel admin `/admin`
