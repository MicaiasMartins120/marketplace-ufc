import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth";
import { badRequest, forbidden, noContent, serverError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

// DELETE /api/uploads/products/[id]
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const currentUser = await requireAuth();
    const supabase = await createClient();

    const { data: img } = await supabase
      .from("product_images")
      .select("url, products!inner(seller_id)")
      .eq("id", id)
      .single();

    if (!img) return badRequest("Imagem não encontrada");

    const sellerCheck = img as unknown as { products: { seller_id: string } };
    if (sellerCheck.products.seller_id !== currentUser.id) return forbidden();

    const url = new URL(img.url);
    const storagePath = url.pathname.split("/storage/v1/object/public/products/")[1];
    if (storagePath) {
      await supabase.storage.from("products").remove([storagePath]);
    }

    await supabase.from("product_images").delete().eq("id", id);
    return noContent();
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[uploads/delete]", err);
    return serverError();
  }
}
