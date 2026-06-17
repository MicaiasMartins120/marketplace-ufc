import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  const require = createRequire(join(process.cwd(), "package.json"));
  const swaggerUiCss = readFileSync(
    require.resolve("swagger-ui-dist/swagger-ui.css"),
    "utf8"
  );
  const swaggerUiBundleJs = readFileSync(
    require.resolve("swagger-ui-dist/swagger-ui-bundle.js"),
    "utf8"
  );
  const swaggerUiStandalonePresetJs = readFileSync(
    require.resolve("swagger-ui-dist/swagger-ui-standalone-preset.js"),
    "utf8"
  );

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Marketplace UFC — API Docs</title>
  <style>${swaggerUiCss}</style>
  <style>
    /* ── Reset & Base ──────────────────────────────────────── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --ufc-blue:      #003087;
      --ufc-green:     #007A53;
      --ufc-gold:      #F5A623;
      --ufc-bg:        #F4F6FA;
      --ufc-surface:   #FFFFFF;
      --ufc-border:    #DDE3EE;
      --ufc-text:      #1A2035;
      --ufc-muted:     #6B7A9A;
      --ufc-radius:    10px;
      --ufc-shadow:    0 2px 12px rgba(0,48,135,0.09);
    }

    body {
      background: var(--ufc-bg);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--ufc-text);
      min-height: 100vh;
    }

    /* ── Header ───────────────────────────────────────────── */
    .docs-header {
      background: linear-gradient(135deg, var(--ufc-blue) 0%, #001a5c 100%);
      padding: 28px 40px 24px;
      display: flex;
      align-items: center;
      gap: 18px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.18);
    }

    .docs-header-logo {
      width: 48px;
      height: 48px;
      background: var(--ufc-green);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      font-weight: 900;
      color: #fff;
      letter-spacing: -1px;
      flex-shrink: 0;
    }

    .docs-header-text h1 {
      color: #fff;
      font-size: 22px;
      font-weight: 700;
      line-height: 1.2;
    }

    .docs-header-text p {
      color: rgba(255,255,255,0.65);
      font-size: 13px;
      margin-top: 3px;
    }

    .docs-header-badges {
      margin-left: auto;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .badge {
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 20px;
      letter-spacing: 0.3px;
    }
    .badge-version  { background: var(--ufc-gold); color: #1A2035; }
    .badge-supabase { background: rgba(255,255,255,0.15); color: #fff; border: 1px solid rgba(255,255,255,0.25); }
    .badge-next     { background: rgba(255,255,255,0.15); color: #fff; border: 1px solid rgba(255,255,255,0.25); }

    /* ── Info bar ─────────────────────────────────────────── */
    .docs-info-bar {
      background: var(--ufc-surface);
      border-bottom: 1px solid var(--ufc-border);
      padding: 10px 40px;
      display: flex;
      align-items: center;
      gap: 24px;
      font-size: 12.5px;
      color: var(--ufc-muted);
      flex-wrap: wrap;
    }

    .docs-info-bar a {
      color: var(--ufc-blue);
      text-decoration: none;
      font-weight: 500;
    }
    .docs-info-bar a:hover { text-decoration: underline; }

    .info-divider { color: var(--ufc-border); }

    /* ── Swagger wrapper ──────────────────────────────────── */
    #swagger-ui {
      max-width: 1200px;
      margin: 0 auto;
      padding: 28px 24px 60px;
    }

    /* ── Swagger UI overrides ─────────────────────────────── */
    .swagger-ui .topbar { display: none !important; }

    .swagger-ui .info {
      background: var(--ufc-surface);
      border: 1px solid var(--ufc-border);
      border-radius: var(--ufc-radius);
      padding: 24px 28px;
      box-shadow: var(--ufc-shadow);
      margin-bottom: 24px;
    }

    .swagger-ui .info .title {
      font-size: 24px !important;
      color: var(--ufc-blue) !important;
      font-weight: 800 !important;
    }

    .swagger-ui .info .description p,
    .swagger-ui .info .description li { color: var(--ufc-text) !important; }

    .swagger-ui .info .description table {
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 13px;
    }
    .swagger-ui .info .description table th,
    .swagger-ui .info .description table td {
      border: 1px solid var(--ufc-border);
      padding: 6px 12px;
    }
    .swagger-ui .info .description table th {
      background: var(--ufc-bg);
      font-weight: 600;
    }

    .swagger-ui .scheme-container {
      background: var(--ufc-surface);
      border: 1px solid var(--ufc-border);
      border-radius: var(--ufc-radius);
      box-shadow: var(--ufc-shadow);
      padding: 12px 20px;
      margin-bottom: 20px;
    }

    /* Tags (sections) */
    .swagger-ui .opblock-tag {
      background: var(--ufc-surface);
      border: 1px solid var(--ufc-border);
      border-radius: var(--ufc-radius);
      padding: 12px 20px !important;
      margin-bottom: 8px !important;
      font-size: 16px !important;
      font-weight: 700 !important;
      color: var(--ufc-blue) !important;
      box-shadow: var(--ufc-shadow);
      transition: background 0.15s;
    }
    .swagger-ui .opblock-tag:hover { background: #f0f4ff; }
    .swagger-ui .opblock-tag-section { margin-bottom: 16px; }

    /* Operation blocks */
    .swagger-ui .opblock {
      border-radius: var(--ufc-radius) !important;
      border: 1px solid var(--ufc-border) !important;
      box-shadow: var(--ufc-shadow) !important;
      margin-bottom: 8px !important;
      overflow: hidden;
    }

    /* HTTP method colours */
    .swagger-ui .opblock.opblock-get    { border-left: 4px solid #10B981 !important; }
    .swagger-ui .opblock.opblock-post   { border-left: 4px solid #3B82F6 !important; }
    .swagger-ui .opblock.opblock-patch  { border-left: 4px solid #F59E0B !important; }
    .swagger-ui .opblock.opblock-delete { border-left: 4px solid #EF4444 !important; }
    .swagger-ui .opblock.opblock-put    { border-left: 4px solid #8B5CF6 !important; }

    .swagger-ui .opblock-summary { padding: 10px 18px !important; }
    .swagger-ui .opblock-summary-method {
      border-radius: 6px !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      min-width: 68px !important;
      text-align: center;
    }

    .swagger-ui .opblock.opblock-get    .opblock-summary-method { background: #10B981 !important; }
    .swagger-ui .opblock.opblock-post   .opblock-summary-method { background: #3B82F6 !important; }
    .swagger-ui .opblock.opblock-patch  .opblock-summary-method { background: #F59E0B !important; }
    .swagger-ui .opblock.opblock-delete .opblock-summary-method { background: #EF4444 !important; }

    .swagger-ui .opblock-summary-path { font-size: 14px !important; font-weight: 600 !important; }
    .swagger-ui .opblock-summary-description { color: var(--ufc-muted) !important; font-size: 12.5px !important; }

    .swagger-ui .btn.execute {
      background: var(--ufc-blue) !important;
      border-color: var(--ufc-blue) !important;
      border-radius: 8px !important;
      font-weight: 600 !important;
      transition: opacity 0.15s;
    }
    .swagger-ui .btn.execute:hover { opacity: 0.88; }

    .swagger-ui .btn.authorize {
      background: var(--ufc-green) !important;
      border-color: var(--ufc-green) !important;
      border-radius: 8px !important;
      font-weight: 600 !important;
      color: #fff !important;
    }

    .swagger-ui .response-col_status { font-weight: 700 !important; }

    .swagger-ui select,
    .swagger-ui input[type=text],
    .swagger-ui textarea {
      border-radius: 6px !important;
      border-color: var(--ufc-border) !important;
      font-size: 13px !important;
    }

    /* Models section */
    .swagger-ui section.models {
      background: var(--ufc-surface);
      border: 1px solid var(--ufc-border);
      border-radius: var(--ufc-radius);
      box-shadow: var(--ufc-shadow);
    }
    .swagger-ui section.models h4 {
      font-size: 16px !important;
      font-weight: 700 !important;
      color: var(--ufc-blue) !important;
    }

    /* Scrollbar */
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: var(--ufc-bg); }
    ::-webkit-scrollbar-thumb { background: var(--ufc-border); border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: var(--ufc-muted); }

    @media (max-width: 600px) {
      .docs-header { padding: 18px 20px; }
      .docs-info-bar { padding: 10px 20px; }
      #swagger-ui { padding: 16px 12px 40px; }
      .docs-header-badges { display: none; }
    }
  </style>
</head>
<body>

  <!-- ── Header ─────────────────────────────────────────────────── -->
  <header class="docs-header">
    <div class="docs-header-logo">UFC</div>
    <div class="docs-header-text">
      <h1>Marketplace Universitário UFC</h1>
      <p>Documentação interativa da API REST</p>
    </div>
    <div class="docs-header-badges">
      <span class="badge badge-version">v1.0.0</span>
      <span class="badge badge-next">Next.js 16</span>
      <span class="badge badge-supabase">Supabase</span>
    </div>
  </header>

  <!-- ── Info bar ───────────────────────────────────────────────── -->
  <div class="docs-info-bar">
    <span><a href="/api/docs/openapi.json" target="_blank">openapi.json</a></span>
    <span class="info-divider">|</span>
    <span>Auth via cookie httpOnly (Supabase JWT)</span>
    <span class="info-divider">|</span>
    <span>Apenas <strong>@alu.ufc.br</strong></span>
    <span class="info-divider">|</span>
    <span>RLS ativado em todas as tabelas</span>
  </div>

  <!-- ── Swagger UI ─────────────────────────────────────────────── -->
  <div id="swagger-ui"></div>

  <script>${swaggerUiBundleJs}</script>
  <script>${swaggerUiStandalonePresetJs}</script>
  <script>
    window.onload = function () {
      SwaggerUIBundle({
        url: "/api/docs/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
        layout: "StandaloneLayout",
        defaultModelsExpandDepth: 1,
        defaultModelExpandDepth: 2,
        docExpansion: "list",
        filter: true,
        tryItOutEnabled: false,
        syntaxHighlight: { activate: true, theme: "monokai" },
        tagsSorter: "alpha",
        operationsSorter: "alpha",
        showExtensions: false,
        showCommonExtensions: false,
        requestInterceptor: (req) => {
          req.headers["X-Requested-With"] = "SwaggerUI";
          return req;
        },
      });
    };
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
