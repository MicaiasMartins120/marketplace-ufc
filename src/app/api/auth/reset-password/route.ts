import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resetPasswordSchema } from "@/lib/validations";
import { enforceRateLimit } from "@/lib/rate-limit";
import { ok, unprocessable, serverError, formatZodErrors } from "@/lib/api-response";
import { buildAppUrl } from "@/lib/app-url";

export async function POST(request: NextRequest) {
  try {
    const limited = enforceRateLimit(request, {
      key: "auth:reset-password",
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (limited) return limited;

    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return unprocessable(formatZodErrors(parsed.error.issues));
    }

    const supabase = await createClient();
    const redirectTo = buildAppUrl("/auth/callback?next=/reset-password/confirm", request);

    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo,
    });

    if (error) {
      console.error("[reset-password] supabase error:", error);
      return serverError();
    }

    return ok({
      message: "Se o email existir, você receberá as instruções de redefinição.",
    });
  } catch (err) {
    console.error("[reset-password]", err);
    return serverError();
  }
}
