import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validations";
import { getCurrentUser } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  ok,
  unauthorized,
  serverError,
  unprocessable,
  formatZodErrors,
} from "@/lib/api-response";

// POST /api/auth/login
export async function POST(request: NextRequest) {
  try {
    const limited = enforceRateLimit(request, {
      key: "auth:login",
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (limited) return limited;

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return unprocessable(formatZodErrors(parsed.error.issues));
    }

    const { email, password } = parsed.data;
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return unauthorized("Email ou senha inválidos");
    }

    const profile = await getCurrentUser();

    return ok({ user: profile, session: { expires_at: data.session?.expires_at } });
  } catch (err) {
    console.error("[login]", err);
    return serverError();
  }
}
