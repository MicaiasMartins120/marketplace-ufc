import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { ok, unauthorized, forbidden, serverError } from "@/lib/api-response";

// GET /api/admin/products
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const supabase = await createAdminClient();
    const status = request.nextUrl.searchParams.get("status");
    const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") ?? 1));
    const limit = 50;
    const from = (page - 1) * limit;

    let query = supabase
      .from("products")
      .select("*, users!seller_id(id, name, email), categories(*), product_images(*)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, from + limit - 1);

    if (status) query = query.eq("status", status.toUpperCase());

    const { data, error, count } = await query;
    if (error) return serverError();
    return ok({ products: data, pagination: { page, limit, total: count ?? 0 } });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED")
      return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN")
      return forbidden();
    console.error("[admin/products]", err);
    return serverError();
  }
}
