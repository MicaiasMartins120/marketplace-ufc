import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { ok, notFound, unauthorized, serverError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

/**
 * GET /api/products/[id]/contact
 *
 * Returns the WhatsApp contact URL only to authenticated users.
 * The phone number is never exposed in public product listings.
 */
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return unauthorized("Faça login para entrar em contato com o vendedor");

    const { id } = await params;
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("products")
      .select("whatsapp_contact, title, status")
      .eq("id", id)
      .eq("status", "ACTIVE")
      .single();

    if (error || !data) return notFound("Anúncio não encontrado ou indisponível");

    const message = encodeURIComponent(
      `Olá! Tenho interesse no seu anúncio: ${data.title}`
    );

    return ok({
      contact_url: `https://wa.me/${data.whatsapp_contact}?text=${message}`,
    });
  } catch (err) {
    console.error("[products/contact]", err);
    return serverError();
  }
}
