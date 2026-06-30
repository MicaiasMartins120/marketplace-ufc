import { NextRequest } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { updateProductSchema } from "@/lib/validations";
import { getCurrentUser } from "@/lib/auth";
import {
  ok,
  noContent,
  notFound,
  forbidden,
  unauthorized,
  serverError,
  unprocessable,
  formatZodErrors,
} from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

// GET /api/products/[id]
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await createAdminClient();

    const { data, error } = await supabase
      .from("products")
      .select(
        "*, product_images(*), categories(*), users!seller_id(id, name, avatar_url, campus, bio)"
      )
      .eq("id", id)
      .neq("status", "BANNED")
      .single();

    if (error || !data) return notFound("Anúncio não encontrado");
    return ok(data);
  } catch (err) {
    console.error("[products/get-one]", err);
    return serverError();
  }
}

// PATCH /api/products/[id]
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) return unauthorized();

    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) return unprocessable(formatZodErrors(parsed.error.issues));

    const supabase = await createClient();

    // Ownership check (RLS also enforces this)
    const { data: existing } = await supabase
      .from("products")
      .select("seller_id")
      .eq("id", id)
      .single();

    if (!existing) return notFound("Anúncio não encontrado");
    if (existing.seller_id !== currentUser.id && !currentUser.is_admin) {
      return forbidden();
    }

    const { data, error } = await supabase
      .from("products")
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) return serverError();
    return ok(data);
  } catch (err) {
    console.error("[products/patch]", err);
    return serverError();
  }
}

// DELETE /api/products/[id]
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) return unauthorized();

    const supabase = await createClient();

    const { data: existing } = await supabase
      .from("products")
      .select("seller_id")
      .eq("id", id)
      .single();

    if (!existing) return notFound();
    if (existing.seller_id !== currentUser.id && !currentUser.is_admin) {
      return forbidden();
    }

    await supabase.from("products").delete().eq("id", id);
    return noContent();
  } catch (err) {
    console.error("[products/delete]", err);
    return serverError();
  }
}
