import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { ok, notFound, forbidden, unauthorized, serverError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) return unauthorized();

    const supabase = await createClient();
    const { data: existing } = await supabase.from("products").select("seller_id, status").eq("id", id).single();
    if (!existing) return notFound();
    if (existing.seller_id !== currentUser.id && !currentUser.is_admin) return forbidden();

    const { data, error } = await supabase.from("products").update({ status: "ACTIVE", updated_at: new Date().toISOString() }).eq("id", id).select().single();
    if (error) return serverError();
    return ok(data);
  } catch (err) {
    console.error("[products/activate]", err);
    return serverError();
  }
}
