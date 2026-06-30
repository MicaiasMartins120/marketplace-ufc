import type { OpenAPIObject } from "./types";

const campusEnum = [
  "PICI",
  "BENFICA",
  "PORANGABUÇU",
  "RUSSAS",
  "QUIXADÁ",
  "SOBRAL",
  "CRATEÚS",
  "OUTRO",
];

export const openApiSpec: OpenAPIObject = {
  openapi: "3.0.3",
  info: {
    title: "Marketplace Universitário UFC",
    description: `
API do Marketplace Universitário UFC — plataforma para alunos da Universidade Federal do Ceará comprarem, venderem e trocarem produtos e serviços acadêmicos.

## Autenticação

A API utiliza **JWT via cookies httpOnly** gerenciados pelo Supabase Auth.  
Após o login (\`POST /api/auth/login\`), o cookie de sessão é setado automaticamente e enviado em todas as requisições subsequentes.

## Restrições de acesso

| Rota | Requer auth | Requer admin |
|------|-------------|--------------|
| \`GET /api/products\` | ❌ | ❌ |
| \`POST /api/products\` | ✅ | ❌ |
| \`GET /api/products/{id}/contact\` | ✅ | ❌ |
| \`/api/admin/*\` | ✅ | ✅ |

## Email institucional

Apenas emails \`@alu.ufc.br\` são aceitos no cadastro e recuperação de senha.

## WhatsApp

O número de WhatsApp nunca é exposto em listagens públicas.  
Ele é retornado **apenas** via \`GET /api/products/{id}/contact\` para usuários autenticados.
    `,
    version: "1.0.0",
    contact: {
      name: "Marketplace UFC",
      email: "contato@marketplace-ufc.br",
    },
    license: {
      name: "MIT",
    },
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Desenvolvimento local",
    },
    {
      url: "https://marketplace-ufc.vercel.app",
      description: "Produção",
    },
  ],
  tags: [
    {
      name: "Auth",
      description: "Autenticação e gerenciamento de sessão",
    },
    {
      name: "Usuários",
      description: "Perfis de usuários e conformidade LGPD",
    },
    {
      name: "Produtos",
      description: "Anúncios acadêmicos — criação, edição, busca e status",
    },
    {
      name: "Favoritos",
      description: "Salvar e gerenciar anúncios favoritos",
    },
    {
      name: "Denúncias",
      description: "Reportar anúncios suspeitos ou inadequados",
    },
    {
      name: "Categorias",
      description: "Categorias de produtos disponíveis",
    },
    {
      name: "Uploads",
      description: "Upload de imagens para anúncios via Supabase Storage",
    },
    {
      name: "Legal",
      description: "Política de privacidade e termos de uso (LGPD)",
    },
    {
      name: "Admin",
      description: "Painel administrativo — moderação de usuários e anúncios",
    },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "sb-access-token",
        description: "Cookie de sessão gerenciado automaticamente pelo Supabase Auth após login.",
      },
    },
    schemas: {
      // ── Enums ───────────────────────────────────────────────────────────────
      Campus: {
        type: "string",
        enum: campusEnum,
        example: "PICI",
      },
      ProductStatus: {
        type: "string",
        enum: ["ACTIVE", "SOLD", "INACTIVE", "BANNED"],
        description: "ACTIVE = visível | SOLD = vendido | INACTIVE = pausado | BANNED = banido por admin",
        example: "ACTIVE",
      },
      ProductCondition: {
        type: "string",
        enum: ["NOVO", "SEMI_NOVO", "BOM", "REGULAR", "RUIM"],
        example: "BOM",
      },
      ReportReason: {
        type: "string",
        enum: ["FRAUDE", "SPAM", "CONTEUDO_IMPROPRIO", "PRODUTO_INEXISTENTE"],
        example: "FRAUDE",
      },

      // ── Models ──────────────────────────────────────────────────────────────
      User: {
        type: "object",
        properties: {
          id:         { type: "string", format: "uuid", example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890" },
          name:       { type: "string", example: "João Silva" },
          email:      { type: "string", format: "email", example: "joao123@alu.ufc.br" },
          whatsapp:   { type: "string", example: "5588999999999" },
          avatar_url: { type: "string", format: "uri", nullable: true, example: "https://projeto.supabase.co/storage/v1/object/public/avatars/user-id/avatar.jpg" },
          course:     { type: "string", nullable: true, example: "Ciência da Computação" },
          campus:     { $ref: "#/components/schemas/Campus", nullable: true },
          bio:        { type: "string", nullable: true, example: "Estudante do 5º semestre de CC." },
          is_admin:   { type: "boolean", example: false },
          created_at: { type: "string", format: "date-time" },
          updated_at: { type: "string", format: "date-time" },
        },
      },
      UserPublic: {
        type: "object",
        description: "Perfil público — sem email, whatsapp ou is_admin",
        properties: {
          id:         { type: "string", format: "uuid" },
          name:       { type: "string", example: "João Silva" },
          avatar_url: { type: "string", format: "uri", nullable: true },
          course:     { type: "string", nullable: true },
          campus:     { $ref: "#/components/schemas/Campus", nullable: true },
          bio:        { type: "string", nullable: true },
          created_at: { type: "string", format: "date-time" },
        },
      },
      Category: {
        type: "object",
        properties: {
          id:   { type: "string", format: "uuid" },
          name: { type: "string", example: "Livros" },
          slug: { type: "string", example: "livros" },
        },
      },
      ProductImage: {
        type: "object",
        properties: {
          id:         { type: "string", format: "uuid" },
          product_id: { type: "string", format: "uuid" },
          url:        { type: "string", format: "uri" },
          order:      { type: "integer", example: 0 },
          created_at: { type: "string", format: "date-time" },
        },
      },
      Product: {
        type: "object",
        properties: {
          id:               { type: "string", format: "uuid" },
          seller_id:        { type: "string", format: "uuid" },
          title:            { type: "string", example: "Cálculo Vol. 1 — James Stewart" },
          description:      { type: "string", example: "Livro em ótimo estado, poucas marcações a lápis." },
          category_id:      { type: "string", format: "uuid" },
          price:            { type: "number", format: "float", nullable: true, example: 45.00 },
          condition:        { $ref: "#/components/schemas/ProductCondition" },
          exchange_allowed: { type: "boolean", example: false },
          campus:           { $ref: "#/components/schemas/Campus", nullable: true },
          status:           { $ref: "#/components/schemas/ProductStatus" },
          created_at:       { type: "string", format: "date-time" },
          updated_at:       { type: "string", format: "date-time" },
          images:           { type: "array", items: { $ref: "#/components/schemas/ProductImage" } },
          seller:           { $ref: "#/components/schemas/UserPublic" },
          category:         { $ref: "#/components/schemas/Category" },
        },
      },
      Favorite: {
        type: "object",
        properties: {
          id:         { type: "string", format: "uuid" },
          user_id:    { type: "string", format: "uuid" },
          product_id: { type: "string", format: "uuid" },
          created_at: { type: "string", format: "date-time" },
          product:    { $ref: "#/components/schemas/Product" },
        },
      },
      Report: {
        type: "object",
        properties: {
          id:          { type: "string", format: "uuid" },
          reporter_id: { type: "string", format: "uuid" },
          product_id:  { type: "string", format: "uuid" },
          reason:      { $ref: "#/components/schemas/ReportReason" },
          description: { type: "string", nullable: true, example: "Vendedor pediu pagamento antecipado via PIX e sumiu." },
          created_at:  { type: "string", format: "date-time" },
        },
      },
      Pagination: {
        type: "object",
        properties: {
          page:  { type: "integer", example: 1 },
          limit: { type: "integer", example: 20 },
          total: { type: "integer", example: 84 },
          pages: { type: "integer", example: 5 },
        },
      },

      // ── Request bodies ──────────────────────────────────────────────────────
      RegisterRequest: {
        type: "object",
        required: ["name", "email", "password", "whatsapp", "consent"],
        properties: {
          name:     { type: "string", minLength: 2, maxLength: 100, example: "João Silva" },
          email:    { type: "string", format: "email", example: "joao123@alu.ufc.br", description: "Obrigatoriamente @alu.ufc.br" },
          password: { type: "string", minLength: 8, maxLength: 72, format: "password" },
          whatsapp: { type: "string", pattern: "^\\d{10,13}$", example: "5588999999999" },
          course:   { type: "string", maxLength: 100, example: "Ciência da Computação" },
          campus:   { $ref: "#/components/schemas/Campus" },
          consent:  { type: "boolean", enum: [true], description: "Deve ser true — aceite dos Termos de Uso e Política de Privacidade (LGPD)" },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email:    { type: "string", format: "email", example: "joao123@alu.ufc.br" },
          password: { type: "string", format: "password" },
        },
      },
      ResetPasswordRequest: {
        type: "object",
        required: ["email"],
        properties: {
          email: { type: "string", format: "email", example: "joao123@alu.ufc.br" },
        },
      },
      UpdateUserRequest: {
        type: "object",
        properties: {
          name:     { type: "string", minLength: 2, maxLength: 100 },
          whatsapp: { type: "string", pattern: "^\\d{10,13}$" },
          course:   { type: "string", maxLength: 100 },
          campus:   { $ref: "#/components/schemas/Campus" },
          bio:      { type: "string", maxLength: 500 },
        },
      },
      CreateProductRequest: {
        type: "object",
        required: ["title", "description", "category_id", "condition"],
        properties: {
          title:            { type: "string", minLength: 3, maxLength: 120, example: "Cálculo Vol. 1 — James Stewart" },
          description:      { type: "string", minLength: 10, maxLength: 2000, example: "8ª edição, ótimo estado." },
          category_id:      { type: "string", format: "uuid" },
          price:            { type: "number", minimum: 0, maximum: 99999, nullable: true, example: 45.00 },
          condition:        { $ref: "#/components/schemas/ProductCondition" },
          exchange_allowed: { type: "boolean", default: false },
          campus:           { $ref: "#/components/schemas/Campus", nullable: true },
        },
      },
      UpdateProductRequest: {
        type: "object",
        description: "Todos os campos são opcionais",
        properties: {
          title:            { type: "string", minLength: 3, maxLength: 120 },
          description:      { type: "string", minLength: 10, maxLength: 2000 },
          category_id:      { type: "string", format: "uuid" },
          price:            { type: "number", minimum: 0, maximum: 99999, nullable: true },
          condition:        { $ref: "#/components/schemas/ProductCondition" },
          exchange_allowed: { type: "boolean" },
          campus:           { $ref: "#/components/schemas/Campus", nullable: true },
        },
      },
      CreateReportRequest: {
        type: "object",
        required: ["product_id", "reason"],
        properties: {
          product_id:  { type: "string", format: "uuid" },
          reason:      { $ref: "#/components/schemas/ReportReason" },
          description: { type: "string", maxLength: 1000, example: "Vendedor pediu pagamento antecipado e não respondeu mais." },
        },
      },

      // ── Responses ───────────────────────────────────────────────────────────
      ErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string", example: "Recurso não encontrado" },
          code:  { type: "string", nullable: true, example: "NOT_FOUND" },
        },
      },
      ValidationErrorResponse: {
        type: "object",
        properties: {
          error:  { type: "string", example: "Dados inválidos" },
          errors: {
            type: "object",
            additionalProperties: {
              type: "array",
              items: { type: "string" },
            },
            example: {
              email: ["Apenas emails @alu.ufc.br são permitidos"],
              password: ["Senha deve ter ao menos 8 caracteres"],
            },
          },
        },
      },
    },
    responses: {
      Unauthorized: {
        description: "Não autenticado — faça login primeiro",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { error: "Não autenticado" },
          },
        },
      },
      Forbidden: {
        description: "Acesso negado — sem permissão para este recurso",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { error: "Acesso negado" },
          },
        },
      },
      NotFound: {
        description: "Recurso não encontrado",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { error: "Recurso não encontrado" },
          },
        },
      },
      ValidationError: {
        description: "Erro de validação — verifique os campos enviados",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
          },
        },
      },
      ServerError: {
        description: "Erro interno do servidor",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { error: "Erro interno do servidor" },
          },
        },
      },
    },
    parameters: {
      productId: {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string", format: "uuid" },
        description: "ID do produto (UUID)",
      },
      userId: {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string", format: "uuid" },
        description: "ID do usuário (UUID)",
      },
      page: {
        name: "page",
        in: "query",
        schema: { type: "integer", minimum: 1, default: 1 },
        description: "Número da página",
      },
      limit: {
        name: "limit",
        in: "query",
        schema: { type: "integer", minimum: 1, maximum: 50, default: 20 },
        description: "Itens por página (máx. 50)",
      },
    },
  },

  paths: {
    // ════════════════════════════════════════════════════════════
    // AUTH
    // ════════════════════════════════════════════════════════════
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Cadastrar novo aluno",
        description: "Cria uma conta. Apenas emails `@alu.ufc.br` são aceitos. Envia email de confirmação via Supabase Auth.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
            },
          },
        },
        responses: {
          "201": {
            description: "Conta criada — aguardando confirmação de email",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        message: { type: "string", example: "Conta criada! Verifique seu email para confirmar o cadastro." },
                        user: {
                          type: "object",
                          properties: {
                            id:    { type: "string", format: "uuid" },
                            email: { type: "string", format: "email" },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          "409": {
            description: "Email já cadastrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: { error: "Este email já está cadastrado" } } },
          },
          "422": { $ref: "#/components/responses/ValidationError" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login",
        description: "Autentica o usuário e seta o cookie de sessão httpOnly.",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } },
          },
        },
        responses: {
          "200": {
            description: "Login realizado com sucesso",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        user:    { $ref: "#/components/schemas/User" },
                        session: {
                          type: "object",
                          properties: {
                            expires_at: { type: "integer", example: 1735689600 },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": { description: "Email ou senha inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
    },

    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout",
        description: "Encerra a sessão e limpa o cookie.",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Sessão encerrada",
            content: { "application/json": { schema: { type: "object", properties: { data: { type: "object", properties: { message: { type: "string", example: "Sessão encerrada" } } } } } } },
          },
        },
      },
    },

    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Usuário autenticado atual",
        description: "Retorna os dados do usuário logado.",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Dados do usuário",
            content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/User" } } } } },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    "/api/auth/reset-password": {
      post: {
        tags: ["Auth"],
        summary: "Solicitar redefinição de senha",
        description: "Envia email de redefinição. Sempre retorna 200 para evitar enumeração de emails.",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/ResetPasswordRequest" } } },
        },
        responses: {
          "200": {
            description: "Email enviado (ou não — resposta sempre igual)",
            content: { "application/json": { schema: { type: "object", properties: { data: { type: "object", properties: { message: { type: "string" } } } } } } },
          },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
    },

    // ════════════════════════════════════════════════════════════
    // USERS
    // ════════════════════════════════════════════════════════════
    "/api/users/{id}": {
      get: {
        tags: ["Usuários"],
        summary: "Perfil público de um usuário",
        description: "Retorna os dados públicos do perfil (sem email, WhatsApp ou is_admin).",
        parameters: [{ $ref: "#/components/parameters/userId" }],
        responses: {
          "200": {
            description: "Perfil público",
            content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/UserPublic" } } } } },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      patch: {
        tags: ["Usuários"],
        summary: "Editar meu perfil",
        description: "Atualiza os dados do usuário autenticado. O `{id}` deve ser `me` ou o próprio UUID.",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/userId" }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateUserRequest" } } },
        },
        responses: {
          "200": {
            description: "Perfil atualizado",
            content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/User" } } } } },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      delete: {
        tags: ["Usuários"],
        summary: "Excluir minha conta (LGPD)",
        description: "Remove permanentemente o perfil, anúncios, imagens, favoritos e denúncias. Logs anonimizados podem ser retidos para auditoria.",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/userId" }],
        responses: {
          "204": { description: "Conta excluída com sucesso" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/users/me/export": {
      get: {
        tags: ["Usuários"],
        summary: "Exportar meus dados (LGPD)",
        description: "Retorna todos os dados pessoais armazenados: perfil, anúncios, favoritos e denúncias. Conforme Art. 18 da LGPD.",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Pacote completo de dados do usuário",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        exported_at: { type: "string", format: "date-time" },
                        profile:     { $ref: "#/components/schemas/User" },
                        products:    { type: "array", items: { $ref: "#/components/schemas/Product" } },
                        favorites:   { type: "array", items: { $ref: "#/components/schemas/Favorite" } },
                        reports:     { type: "array", items: { $ref: "#/components/schemas/Report" } },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    // ════════════════════════════════════════════════════════════
    // PRODUCTS
    // ════════════════════════════════════════════════════════════
    "/api/products": {
      get: {
        tags: ["Produtos"],
        summary: "Listar anúncios",
        description: "Retorna anúncios com status `ACTIVE`. Suporta busca textual, filtros e ordenação.",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" }, description: "Busca textual em título e descrição" },
          { name: "category", in: "query", schema: { type: "string", example: "livros" }, description: "Slug da categoria" },
          { name: "campus", in: "query", schema: { $ref: "#/components/schemas/Campus" }, description: "Campus" },
          { name: "min", in: "query", schema: { type: "number", minimum: 0 }, description: "Preço mínimo" },
          { name: "max", in: "query", schema: { type: "number" }, description: "Preço máximo" },
          { name: "sort", in: "query", schema: { type: "string", enum: ["recent", "price_asc", "price_desc"], default: "recent" }, description: "Ordenação" },
          { $ref: "#/components/parameters/page" },
          { $ref: "#/components/parameters/limit" },
        ],
        responses: {
          "200": {
            description: "Lista paginada de anúncios",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        products:   { type: "array", items: { $ref: "#/components/schemas/Product" } },
                        pagination: { $ref: "#/components/schemas/Pagination" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Produtos"],
        summary: "Criar anúncio",
        description: "Cria um novo anúncio. O `whatsapp_contact` é preenchido automaticamente com o WhatsApp do usuário autenticado.",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CreateProductRequest" } } },
        },
        responses: {
          "201": {
            description: "Anúncio criado",
            content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Product" } } } } },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
    },

    "/api/products/{id}": {
      get: {
        tags: ["Produtos"],
        summary: "Detalhe de um anúncio",
        description: "Retorna um anúncio com imagens, categoria e perfil público do vendedor.",
        parameters: [{ $ref: "#/components/parameters/productId" }],
        responses: {
          "200": {
            description: "Anúncio encontrado",
            content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Product" } } } } },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      patch: {
        tags: ["Produtos"],
        summary: "Editar anúncio",
        description: "Atualiza os dados de um anúncio. Apenas o dono ou um admin podem editar.",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/productId" }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateProductRequest" } } },
        },
        responses: {
          "200": {
            description: "Anúncio atualizado",
            content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Product" } } } } },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      delete: {
        tags: ["Produtos"],
        summary: "Excluir anúncio",
        description: "Remove permanentemente o anúncio. Apenas o dono ou admin.",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/productId" }],
        responses: {
          "204": { description: "Anúncio excluído" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/products/{id}/sold": {
      patch: {
        tags: ["Produtos"],
        summary: "Marcar como vendido",
        description: "Altera o status do anúncio para `SOLD`.",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/productId" }],
        responses: {
          "200": { description: "Status atualizado para SOLD", content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Product" } } } } } },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/products/{id}/pause": {
      patch: {
        tags: ["Produtos"],
        summary: "Pausar anúncio",
        description: "Altera o status para `INACTIVE`. O anúncio deixa de aparecer no feed.",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/productId" }],
        responses: {
          "200": { description: "Anúncio pausado", content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Product" } } } } } },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/products/{id}/activate": {
      patch: {
        tags: ["Produtos"],
        summary: "Reativar anúncio",
        description: "Altera o status para `ACTIVE`. O anúncio volta a aparecer no feed.",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/productId" }],
        responses: {
          "200": { description: "Anúncio reativado", content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Product" } } } } } },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/products/{id}/contact": {
      get: {
        tags: ["Produtos"],
        summary: "Obter URL de contato WhatsApp",
        description: "Retorna a URL `wa.me` para contato com o vendedor. **O número nunca é exposto em listagens públicas** — apenas aqui, para usuários autenticados.",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/productId" }],
        responses: {
          "200": {
            description: "URL de contato gerada",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        contact_url: {
                          type: "string",
                          format: "uri",
                          example: "https://wa.me/5588999999999?text=Ol%C3%A1%21%20Tenho%20interesse%20no%20seu%20an%C3%BAncio%3A%20C%C3%A1lculo%20Vol.%201",
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    // ════════════════════════════════════════════════════════════
    // FAVORITES
    // ════════════════════════════════════════════════════════════
    "/api/favorites": {
      get: {
        tags: ["Favoritos"],
        summary: "Listar meus favoritos",
        description: "Retorna todos os anúncios salvos pelo usuário autenticado.",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Lista de favoritos",
            content: { "application/json": { schema: { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/Favorite" } } } } } },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    "/api/favorites/{productId}": {
      post: {
        tags: ["Favoritos"],
        summary: "Favoritar anúncio",
        description: "Adiciona um anúncio à lista de favoritos do usuário.",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "productId", in: "path", required: true, schema: { type: "string", format: "uuid" }, description: "ID do produto a favoritar" },
        ],
        responses: {
          "201": { description: "Adicionado aos favoritos", content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Favorite" } } } } } },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "409": { description: "Produto já favoritado", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
      delete: {
        tags: ["Favoritos"],
        summary: "Desfavoritar anúncio",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "productId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          "204": { description: "Removido dos favoritos" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    // ════════════════════════════════════════════════════════════
    // REPORTS
    // ════════════════════════════════════════════════════════════
    "/api/reports": {
      post: {
        tags: ["Denúncias"],
        summary: "Denunciar anúncio",
        description: "Cria uma denúncia contra um anúncio. Cada usuário pode denunciar um anúncio apenas uma vez.",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CreateReportRequest" } } },
        },
        responses: {
          "201": { description: "Denúncia registrada", content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Report" } } } } } },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "409": { description: "Você já denunciou este anúncio", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      get: {
        tags: ["Denúncias"],
        summary: "Minhas denúncias",
        description: "Lista as denúncias feitas pelo usuário autenticado.",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Lista de denúncias",
            content: { "application/json": { schema: { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/Report" } } } } } },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    // ════════════════════════════════════════════════════════════
    // CATEGORIES
    // ════════════════════════════════════════════════════════════
    "/api/categories": {
      get: {
        tags: ["Categorias"],
        summary: "Listar categorias",
        description: "Retorna todas as categorias disponíveis. Rota pública.",
        responses: {
          "200": {
            description: "Lista de categorias",
            content: {
              "application/json": {
                schema: { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/Category" } } } },
                example: {
                  data: [
                    { id: "uuid-1", name: "Livros", slug: "livros" },
                    { id: "uuid-2", name: "Eletrônicos", slug: "eletronicos" },
                    { id: "uuid-3", name: "Materiais Acadêmicos", slug: "materiais" },
                    { id: "uuid-4", name: "Serviços", slug: "servicos" },
                  ],
                },
              },
            },
          },
        },
      },
    },

    // ════════════════════════════════════════════════════════════
    // UPLOADS
    // ════════════════════════════════════════════════════════════
    "/api/uploads/products": {
      post: {
        tags: ["Uploads"],
        summary: "Upload de imagens para anúncio",
        description: "Faz upload de até 6 imagens por anúncio (max 5MB cada). Tipos permitidos: `jpg`, `png`, `webp`.",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["product_id", "files"],
                properties: {
                  product_id: { type: "string", format: "uuid", description: "ID do produto ao qual as imagens pertencem" },
                  files: {
                    type: "array",
                    items: { type: "string", format: "binary" },
                    description: "Arquivos de imagem (máx. 6, 5MB cada, jpg/png/webp)",
                    maxItems: 6,
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Imagens enviadas com sucesso",
            content: { "application/json": { schema: { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/ProductImage" } } } } } },
          },
          "400": { description: "Arquivo inválido (tipo, tamanho ou limite excedido)", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
      delete: {
        tags: ["Uploads"],
        summary: "Remover imagem de anúncio",
        description: "Remove uma imagem do Storage e do banco. Apenas o dono do anúncio pode remover.",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" }, description: "ID da imagem (product_images.id)" },
        ],
        responses: {
          "204": { description: "Imagem removida" },
          "400": { description: "Imagem não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },

    // ════════════════════════════════════════════════════════════
    // LEGAL
    // ════════════════════════════════════════════════════════════
    "/api/legal/privacy-policy": {
      get: {
        tags: ["Legal"],
        summary: "Política de Privacidade",
        description: "Retorna a política de privacidade da plataforma (LGPD).",
        responses: {
          "200": {
            description: "Política de privacidade",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        version:    { type: "string", example: "1.0.0" },
                        updated_at: { type: "string", example: "2026-01-01" },
                        sections:   { type: "array", items: { type: "object", properties: { title: { type: "string" }, content: { type: "string" } } } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    "/api/legal/terms": {
      get: {
        tags: ["Legal"],
        summary: "Termos de Uso",
        description: "Retorna os termos de uso da plataforma.",
        responses: {
          "200": {
            description: "Termos de uso",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        version:    { type: "string", example: "1.0.0" },
                        updated_at: { type: "string", example: "2026-01-01" },
                        sections:   { type: "array", items: { type: "object", properties: { title: { type: "string" }, content: { type: "string" } } } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ════════════════════════════════════════════════════════════
    // ADMIN
    // ════════════════════════════════════════════════════════════
    "/api/admin/users": {
      get: {
        tags: ["Admin"],
        summary: "Listar todos os usuários",
        description: "Retorna todos os usuários cadastrados. **Requer role admin.**",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/page" }],
        responses: {
          "200": {
            description: "Lista paginada de usuários",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        users:      { type: "array", items: { $ref: "#/components/schemas/User" } },
                        pagination: { $ref: "#/components/schemas/Pagination" },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },

    "/api/admin/users/{id}/ban": {
      patch: {
        tags: ["Admin"],
        summary: "Banir usuário",
        description: "Bane o usuário no Supabase Auth e altera todos os seus anúncios para `BANNED`. **Requer role admin.**",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/userId" }],
        responses: {
          "200": {
            description: "Usuário banido",
            content: { "application/json": { schema: { type: "object", properties: { data: { type: "object", properties: { message: { type: "string", example: "Usuário banido com sucesso" } } } } } } },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/admin/products": {
      get: {
        tags: ["Admin"],
        summary: "Listar todos os anúncios",
        description: "Retorna todos os anúncios de qualquer status, com dados do vendedor. **Requer role admin.**",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "status", in: "query", schema: { $ref: "#/components/schemas/ProductStatus" }, description: "Filtrar por status" },
          { $ref: "#/components/parameters/page" },
        ],
        responses: {
          "200": {
            description: "Lista paginada de anúncios",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        products:   { type: "array", items: { $ref: "#/components/schemas/Product" } },
                        pagination: { $ref: "#/components/schemas/Pagination" },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },

    "/api/admin/products/{id}": {
      delete: {
        tags: ["Admin"],
        summary: "Remover anúncio",
        description: "Exclui permanentemente um anúncio. **Requer role admin.**",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/productId" }],
        responses: {
          "204": { description: "Anúncio removido" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      patch: {
        tags: ["Admin"],
        summary: "Banir anúncio",
        description: "Altera o status do anúncio para `BANNED`. **Requer role admin.**",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/productId" }],
        responses: {
          "204": { description: "Anúncio banido" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/admin/reports": {
      get: {
        tags: ["Admin"],
        summary: "Listar todas as denúncias",
        description: "Retorna todas as denúncias com dados do produto e do denunciante. **Requer role admin.**",
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/page" }],
        responses: {
          "200": {
            description: "Lista paginada de denúncias",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        reports:    { type: "array", items: { $ref: "#/components/schemas/Report" } },
                        pagination: { $ref: "#/components/schemas/Pagination" },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },
  },
};
