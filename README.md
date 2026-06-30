# Marketplace UFC

Marketplace para a comunidade da UFC anunciar, buscar e negociar produtos entre estudantes e servidores.

## Visão geral

O projeto oferece:

- cadastro e login com e-mail institucional `@alu.ufc.br`
- criação, edição, pausa, ativação, marcação como vendido e remoção de anúncios
- listagem de produtos com busca e filtros
- favoritos
- denúncia de anúncios
- perfil do usuário
- área administrativa
- páginas legais
- exportação e exclusão de dados do usuário

## Tecnologias

- Next.js 16 com App Router
- React 19
- TypeScript
- Supabase para autenticação, banco de dados e storage
- Zod para validação
- Vitest para testes

## Estrutura

```text
src/
  app/        páginas, rotas e APIs
  components/ componentes reutilizáveis
  lib/        integrações, validações e utilitários
  types/      tipos compartilhados
supabase/     schema e configuração do banco
tests/        testes automatizados
```

## Requisitos

- Node.js 20.9 ou superior
- Conta e projeto no Supabase
- Variáveis de ambiente configuradas localmente

## Configuração local

1. Instale as dependências:

```bash
npm install
```

2. Crie o arquivo de ambiente:

```bash
cp .env.local.example .env.local
```

3. Preencha as variáveis:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. Aplique o schema do banco usando `supabase/schema.sql`.

5. Ajuste as URLs do Auth no painel do Supabase:

- Site URL: `http://localhost:3000`
- Redirect URL: `http://localhost:3000/auth/callback`

6. Inicie a aplicação:

```bash
npm run dev
```

Abra `http://localhost:3000`.

## Scripts

- `npm run dev` inicia o ambiente de desenvolvimento
- `npm run build` gera a build de produção
- `npm run start` executa a aplicação compilada
- `npm run lint` roda o ESLint
- `npm run test` executa os testes
- `npm run test:watch` executa os testes em modo observação
- `npm run test:coverage` gera cobertura

## Rotas da interface

- `/` página inicial
- `/products` catálogo de anúncios
- `/products/[id]` detalhes do anúncio
- `/register` cadastro
- `/login` login
- `/profile` perfil
- `/create-product` criação de anúncio
- `/admin` área administrativa
- `/legal` páginas legais
- `/legal/privacy-policy` política de privacidade
- `/legal/terms` termos de uso
- `/reset-password` redefinição de senha
- `/auth` tela de autenticação

## API

### Autenticação

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/reset-password`

### Usuários

- `GET /api/users/[id]`
- `PATCH /api/users/me`
- `DELETE /api/users/me`
- `GET /api/users/me/export`

### Produtos

- `GET /api/products`
- `POST /api/products`
- `GET /api/products/[id]`
- `PATCH /api/products/[id]`
- `DELETE /api/products/[id]`
- `PATCH /api/products/[id]/sold`
- `PATCH /api/products/[id]/pause`
- `PATCH /api/products/[id]/activate`
- `GET /api/products/[id]/contact`

### Favoritos

- `GET /api/favorites`
- `POST /api/favorites/[productId]`
- `DELETE /api/favorites/[productId]`

### Outros

- `GET /api/categories`
- `POST /api/uploads/products`
- `POST /api/reports`
- `GET /api/reports/me`
- `GET /api/legal/privacy-policy`
- `GET /api/legal/terms`
- `GET /api/docs`
- `GET /api/docs/openapi.json`

### Admin

- `GET /api/admin/users`
- `PATCH /api/admin/users/[id]/ban`
- `GET /api/admin/products`
- `PATCH /api/admin/products/[id]`
- `DELETE /api/admin/products/[id]`
- `GET /api/admin/reports`

## Segurança

- validação de e-mail institucional no backend
- cookies `httpOnly` para autenticação
- RLS nas tabelas do Supabase
- verificação de upload por tipo e tamanho
- proteção de rotas no middleware

## Testes

```bash
npm run test
```

Para cobertura:

```bash
npm run test:coverage
```
