import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { noContent, notFound, unauthorized, forbidden, serverError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createAdminClient();

    const { data: existing } = await supabase.from("products").select("id").eq("id", id).single();
    if (!existing) return notFound();

    await supabase.from("products").delete().eq("id", id);
    return noContent();
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED")
      return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN")
      return forbidden();
    console.error("[admin/delete-product]", err);
    return serverError();
  }
}

// PATCH /api/admin/products/[id] — ban product
export async function PATCH(_req: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createAdminClient();

    const { data, error } = await supabase
      .from("products")
      .update({ status: "BANNED", updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) return notFound();
    return noContent();
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED")
      return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN")
      return forbidden();
    console.error("[admin/ban-product]", err);
    return serverError();
  }
}
