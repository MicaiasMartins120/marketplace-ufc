import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Routes that require authentication */
const PRIVATE_ROUTES = ["/profile", "/create-product", "/favorites"];

/** Routes that require admin role */
const ADMIN_ROUTES = ["/admin"];

/** API routes that require authentication */
const PRIVATE_API_PREFIXES = [
  "/api/users/me",
  "/api/products",   // POST / PATCH / DELETE — fine-grained check in handler
  "/api/favorites",
  "/api/reports",
  "/api/uploads",
  "/api/admin",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Build a Supabase client that can read/write cookies ──────────────────
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: always call getUser() to refresh the session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // ── Auth guard for page routes ────────────────────────────────────────────
  const isPrivatePage = PRIVATE_ROUTES.some((r) => pathname.startsWith(r));
  const isAdminPage = ADMIN_ROUTES.some((r) => pathname.startsWith(r));

  if ((isPrivatePage || isAdminPage) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Auth guard for API routes ─────────────────────────────────────────────
  const isPrivateApi = PRIVATE_API_PREFIXES.some((p) => pathname.startsWith(p));

  if (isPrivateApi && !user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  // ── Admin guard (page + API) ──────────────────────────────────────────────
  if (isAdminPage || pathname.startsWith("/api/admin")) {
    if (!user) {
      return pathname.startsWith("/api")
        ? NextResponse.json({ error: "Não autenticado" }, { status: 401 })
        : NextResponse.redirect(new URL("/login", request.url));
    }

    // Fetch is_admin from DB
    const { data: profile } = await supabase
      .from("users")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (!profile?.is_admin) {
      return pathname.startsWith("/api")
        ? NextResponse.json({ error: "Acesso negado" }, { status: 403 })
        : NextResponse.redirect(new URL("/", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static, _next/image
     * - favicon.ico
     * - public assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
