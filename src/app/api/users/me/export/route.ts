import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth";
import { ok, forbidden, serverError } from "@/lib/api-response";

// GET /api/users/me/export — LGPD: full data export
export async function GET() {
  try {
    const currentUser = await requireAuth();
    const supabase = await createClient();

    const [profileRes, productsRes, favoritesRes, reportsRes] = await Promise.all([
      supabase.from("users").select("*").eq("id", currentUser.id).single(),
      supabase.from("products").select("*, product_images(*)").eq("seller_id", currentUser.id),
      supabase.from("favorites").select("*, products(id, title)").eq("user_id", currentUser.id),
      supabase.from("reports").select("*").eq("reporter_id", currentUser.id),
    ]);

    return ok({
      exported_at: new Date().toISOString(),
      profile: profileRes.data,
      products: productsRes.data ?? [],
      favorites: favoritesRes.data ?? [],
      reports: reportsRes.data ?? [],
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[users/export]", err);
    return serverError();
  }
}
