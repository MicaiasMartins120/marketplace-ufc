import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { ok, unauthorized, forbidden, serverError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const supabase = await createAdminClient();
    const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") ?? 1));
    const limit = 50;
    const from = (page - 1) * limit;

    const { data, error, count } = await supabase
      .from("reports")
      .select(
        "*, products(id, title, status), users!reporter_id(id, name, email)",
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .range(from, from + limit - 1);

    if (error) return serverError();
    return ok({ reports: data, pagination: { page, limit, total: count ?? 0 } });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED")
      return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN")
      return forbidden();
    console.error("[admin/reports]", err);
    return serverError();
  }
}
