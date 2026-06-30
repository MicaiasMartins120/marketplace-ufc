import { createAdminClient } from "@/lib/supabase/server";
import { ok, serverError } from "@/lib/api-response";

// GET /api/categories — public
export async function GET() {
  try {
    const supabase = await createAdminClient();

    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug")
      .order("name");

    if (error) return serverError();
    return ok(data ?? []);
  } catch (err) {
    console.error("[categories/get]", err);
    return serverError();
  }
}
