import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth";
import {
  ok,
  created,
  noContent,
  notFound,
  conflict,
  forbidden,
  serverError,
} from "@/lib/api-response";

// GET /api/favorites
export async function GET() {
  try {
    const currentUser = await requireAuth();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("favorites")
      .select(
        "id, created_at, products(id, title, price, condition, status, campus, product_images(url, order))"
      )
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) return serverError();
    return ok(data ?? []);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[favorites/get]", err);
    return serverError();
  }
}

// POST /api/favorites/[productId]
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params;
    const currentUser = await requireAuth();
    const supabase = await createClient();

    // Check if already favorited
    const { data: existing } = await supabase
      .from("favorites")
      .select("id")
      .eq("user_id", currentUser.id)
      .eq("product_id", productId)
      .single();

    if (existing) return conflict("Produto já favoritado");

    const { data, error } = await supabase
      .from("favorites")
      .insert({ user_id: currentUser.id, product_id: productId })
      .select()
      .single();

    if (error) return serverError();
    return created(data);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[favorites/post]", err);
    return serverError();
  }
}

// DELETE /api/favorites/[productId]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params;
    const currentUser = await requireAuth();
    const supabase = await createClient();

    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", currentUser.id)
      .eq("product_id", productId);

    if (error) return notFound("Favorito não encontrado");
    return noContent();
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[favorites/delete]", err);
    return serverError();
  }
}
