import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGES_PER_PRODUCT,
} from "@/lib/validations";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  ok,
  created,
  noContent,
  badRequest,
  forbidden,
  serverError,
} from "@/lib/api-response";

type UploadedImage = {
  id: string;
  product_id: string;
  url: string;
  order: number;
  created_at: string;
};

// POST /api/uploads/products
export async function POST(request: NextRequest) {
  try {
    const currentUser = await requireAuth();
    const limited = enforceRateLimit(request, {
      key: "uploads:products",
      limit: 30,
      windowMs: 60 * 60 * 1000,
      identity: currentUser.id,
    });
    if (limited) return limited;

    const formData = await request.formData();
    const productId = formData.get("product_id") as string | null;
    const files = formData.getAll("files") as File[];

    if (!productId) return badRequest("product_id é obrigatório");
    if (!files.length) return badRequest("Nenhum arquivo enviado");
    if (files.length > MAX_IMAGES_PER_PRODUCT) {
      return badRequest(`Máximo de ${MAX_IMAGES_PER_PRODUCT} imagens por anúncio`);
    }

    const supabase = await createClient();

    // Ownership check
    const { data: product } = await supabase
      .from("products")
      .select("seller_id")
      .eq("id", productId)
      .single();

    if (!product) return badRequest("Produto não encontrado");
    if (product.seller_id !== currentUser.id) return forbidden();

    // Check current image count
    const { count } = await supabase
      .from("product_images")
      .select("id", { count: "exact", head: true })
      .eq("product_id", productId);

    if ((count ?? 0) + files.length > MAX_IMAGES_PER_PRODUCT) {
      return badRequest(
        `Limite de ${MAX_IMAGES_PER_PRODUCT} imagens atingido. Este anúncio já possui ${count} imagem(ns).`
      );
    }

    const uploadedImages: UploadedImage[] = [];

    for (const file of files) {
      // Validate type
      if (!ALLOWED_IMAGE_TYPES.includes(file.type as typeof ALLOWED_IMAGE_TYPES[number])) {
        return badRequest(`Tipo inválido: ${file.type}. Permitidos: jpg, png, webp`);
      }

      // Validate size
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return badRequest(`Arquivo ${file.name} excede 5MB`);
      }

      const ext = file.name.split(".").pop();
      const path = `${currentUser.id}/${productId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const arrayBuffer = await file.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);

      const { error: storageError } = await supabase.storage
        .from("products")
        .upload(path, buffer, { contentType: file.type, upsert: false });

      if (storageError) return serverError(`Upload falhou: ${storageError.message}`);

      const { data: urlData } = supabase.storage
        .from("products")
        .getPublicUrl(path);

      const uploadResult = await supabase
        .from("product_images")
        .insert({ product_id: productId, url: urlData.publicUrl, order: (count ?? 0) + uploadedImages.length })
        .select("id, product_id, url, order, created_at")
        .single();

      const imgRow = uploadResult.data as UploadedImage | null;
      const dbError = uploadResult.error;

      if (dbError || !imgRow)
        return serverError(dbError?.message ?? "Falha ao salvar imagem");

      uploadedImages.push(imgRow);
    }

    return created(uploadedImages);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[uploads/products]", err);
    return serverError();
  }
}
