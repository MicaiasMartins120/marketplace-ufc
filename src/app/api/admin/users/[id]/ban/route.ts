import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { ok, notFound, unauthorized, forbidden, serverError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(_req: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const adminClient = await createAdminClient();

    const { data: user } = await adminClient.from("users").select("id").eq("id", id).single();
    if (!user) return notFound("Usuário não encontrado");

    // Ban all their active products
    await adminClient
      .from("products")
      .update({ status: "BANNED" })
      .eq("seller_id", id)
      .in("status", ["ACTIVE", "INACTIVE"]);

    // Disable auth user via admin API
    const { error } = await adminClient.auth.admin.updateUserById(id, {
      ban_duration: "876600h", // 100 years ≈ permanent
    });

    if (error) return serverError();
    return ok({ message: "Usuário banido com sucesso" });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED")
      return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN")
      return forbidden();
    console.error("[admin/ban-user]", err);
    return serverError();
  }
}
