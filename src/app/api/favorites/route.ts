import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth";
import { ok, forbidden, serverError } from "@/lib/api-response";

export async function GET() {
  try {
    const currentUser = await requireAuth();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("favorites")
      .select(
        "id, created_at, products(id, title, price, condition, status, campus, product_images(url, order))"
      )
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) return serverError();
    return ok(data ?? []);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[favorites/list]", err);
    return serverError();
  }
}
