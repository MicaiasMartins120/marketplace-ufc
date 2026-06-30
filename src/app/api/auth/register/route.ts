import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validations";
import { createUserProfile } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { buildAppUrl } from "@/lib/app-url";
import {
  created,
  badRequest,
  conflict,
  serverError,
  unprocessable,
  formatZodErrors,
} from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const limited = enforceRateLimit(request, {
      key: "auth:register",
      limit: 3,
      windowMs: 60 * 60 * 1000,
    });
    if (limited) return limited;

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return unprocessable(formatZodErrors(parsed.error.issues));
    }

    const { name, email, password, whatsapp, course, campus } = parsed.data;

    const supabase = await createClient();
    const emailRedirectTo = buildAppUrl("/auth/callback", request);

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
        data: { name },
      },
    });

    if (authError) {
      if (authError.code === "user_already_exists") {
        return conflict("Este email já está cadastrado");
      }
      return badRequest(authError.message);
    }

    if (!authData.user) {
      return serverError("Erro ao criar usuário");
    }

    // Create profile row
    await createUserProfile({
      id: authData.user.id,
      name,
      email,
      whatsapp,
      course,
      campus,
    });

    return created({
      message: "Conta criada! Verifique seu email para confirmar o cadastro.",
      user: { id: authData.user.id, email },
    });
  } catch (err) {
    console.error("[register]", err);
    return serverError();
  }
}
