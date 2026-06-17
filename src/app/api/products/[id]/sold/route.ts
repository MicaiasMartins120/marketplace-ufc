import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import {
  ok,
  notFound,
  forbidden,
  unauthorized,
  serverError,
} from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

async function changeStatus(
  request: NextRequest,
  { params }: Params,
  status: "SOLD" | "INACTIVE" | "ACTIVE"
) {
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

  const { data, error } = await supabase
    .from("products")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) return serverError();
  return ok(data);
}

// PATCH /api/products/[id]/sold
export async function PATCH(request: NextRequest, ctx: Params) {
  try {
    return await changeStatus(request, ctx, "SOLD");
  } catch (err) {
    console.error("[products/status]", err);
    return serverError();
  }
}
