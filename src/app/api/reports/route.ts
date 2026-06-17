import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createReportSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  ok,
  created,
  conflict,
  forbidden,
  serverError,
  unprocessable,
  formatZodErrors,
} from "@/lib/api-response";

// POST /api/reports
export async function POST(request: NextRequest) {
  try {
    const currentUser = await requireAuth();
    const limited = enforceRateLimit(request, {
      key: "reports:create",
      limit: 20,
      windowMs: 60 * 60 * 1000,
      identity: currentUser.id,
    });
    if (limited) return limited;

    const body = await request.json();
    const parsed = createReportSchema.safeParse(body);

    if (!parsed.success) {
      return unprocessable(formatZodErrors(parsed.error.issues));
    }

    const supabase = await createClient();

    // Prevent duplicate reports for the same product
    const { data: existing } = await supabase
      .from("reports")
      .select("id")
      .eq("reporter_id", currentUser.id)
      .eq("product_id", parsed.data.product_id)
      .single();

    if (existing) return conflict("Você já denunciou este anúncio");

    const { data, error } = await supabase
      .from("reports")
      .insert({ ...parsed.data, reporter_id: currentUser.id })
      .select()
      .single();

    if (error) return serverError();
    return created(data);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[reports/post]", err);
    return serverError();
  }
}

// GET /api/reports/me
export async function GET() {
  try {
    const currentUser = await requireAuth();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("reports")
      .select("*, products(id, title, status)")
      .eq("reporter_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) return serverError();
    return ok(data ?? []);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[reports/get-me]", err);
    return serverError();
  }
}
