import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/server";
import { updateUserSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import {
  ok,
  noContent,
  notFound,
  forbidden,
  serverError,
  unprocessable,
  formatZodErrors,
} from "@/lib/api-response";

// GET /api/users/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("users")
      .select("id, name, avatar_url, course, campus, bio, created_at")
      .eq("id", id)
      .single();

    if (error || !data) return notFound("Usuário não encontrado");
    return ok(data);
  } catch (err) {
    console.error("[users/get]", err);
    return serverError();
  }
}

// PATCH /api/users/me
export async function PATCH(request: NextRequest) {
  try {
    const currentUser = await requireAuth();
    const body = await request.json();
    const parsed = updateUserSchema.safeParse(body);

    if (!parsed.success) {
      return unprocessable(formatZodErrors(parsed.error.issues));
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("users")
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq("id", currentUser.id)
      .select()
      .single();

    if (error) return serverError();
    return ok(data);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[users/patch]", err);
    return serverError();
  }
}

// DELETE /api/users/me — LGPD: full account deletion
export async function DELETE() {
  try {
    const currentUser = await requireAuth();
    const adminClient = await createAdminClient();

    // 1. Remove product images from Storage
    const { data: images } = await adminClient
      .from("product_images")
      .select("url, product_id")
      .in(
        "product_id",
        (
          await adminClient
            .from("products")
            .select("id")
            .eq("seller_id", currentUser.id)
        ).data?.map((p: { id: string }) => p.id) ?? []
      );

    if (images?.length) {
      const paths = images.map((img: { url: string }) => {
        const url = new URL(img.url);
        return url.pathname.split("/storage/v1/object/public/products/")[1];
      });
      await adminClient.storage.from("products").remove(paths);
    }

    // 2. Remove avatar from Storage
    if (currentUser.avatar_url) {
      const avatarPath = currentUser.avatar_url.split("/storage/v1/object/public/avatars/")[1];
      if (avatarPath) {
        await adminClient.storage.from("avatars").remove([avatarPath]);
      }
    }

    // 3. Cascade delete in DB (products, favorites, reports via FK ON DELETE CASCADE)
    await adminClient.from("users").delete().eq("id", currentUser.id);

    // 4. Delete auth user
    await adminClient.auth.admin.deleteUser(currentUser.id);

    return noContent();
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[users/delete]", err);
    return serverError();
  }
}
