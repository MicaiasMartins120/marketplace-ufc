import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Routes that require authentication */
const PRIVATE_ROUTES = ["/profile", "/create-product", "/products", "/favorites"];

/** Routes that require admin role */
const ADMIN_ROUTES = ["/admin"];

/** API routes that require authentication */
const PRIVATE_API_PREFIXES = ["/api/users/me", "/api/favorites", "/api/reports", "/api/uploads", "/api/admin"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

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
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPrivatePage = PRIVATE_ROUTES.some((route) => pathname.startsWith(route));
  const isAdminPage = ADMIN_ROUTES.some((route) => pathname.startsWith(route));

  if ((isPrivatePage || isAdminPage) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const isProductWrite = pathname === "/api/products" && request.method !== "GET";
  const isProductSubroute = pathname.startsWith("/api/products/") && pathname !== "/api/products";
  const isPrivateApi =
    isProductWrite || isProductSubroute || PRIVATE_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (isPrivateApi && !user) {
    return NextResponse.json({ error: "Nao autenticado" }, { status: 401 });
  }

  if (isAdminPage || pathname.startsWith("/api/admin")) {
    if (!user) {
      return pathname.startsWith("/api")
        ? NextResponse.json({ error: "Nao autenticado" }, { status: 401 })
        : NextResponse.redirect(new URL("/login", request.url));
    }

    const { data: profile } = await supabase.from("users").select("is_admin").eq("id", user.id).single();

    if (!profile?.is_admin) {
      return pathname.startsWith("/api")
        ? NextResponse.json({ error: "Acesso negado" }, { status: 403 })
        : NextResponse.redirect(new URL("/", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
