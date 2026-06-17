import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/server";
import type { User } from "@/types";

/**
 * Returns the authenticated Supabase session user.
 * Returns null if not authenticated.
 */
export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

/**
 * Returns the full User profile from the `users` table.
 * Returns null if not authenticated or profile not found.
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;
  return data as User;
}

/**
 * Returns true if the current user has admin role.
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.is_admin === true;
}

/**
 * Requires authentication — throws 401 shape if not authed.
 * Use in API routes only.
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

/**
 * Requires admin role — throws 403 shape if not admin.
 */
export async function requireAdmin() {
  const user = await requireAuth();
  if (!user.is_admin) throw new Error("FORBIDDEN");
  return user;
}

/**
 * Creates a user profile row after Supabase Auth signup.
 * Called inside POST /api/auth/register.
 */
export async function createUserProfile(params: {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  course?: string;
  campus?: string;
}) {
  const supabase = await createAdminClient();

  const { data, error } = await supabase
    .from("users")
    .insert({
      id: params.id,
      name: params.name,
      email: params.email,
      whatsapp: params.whatsapp,
      course: params.course ?? null,
      campus: params.campus ?? null,
      is_admin: false,
    })
    .select()
    .single();

  if (error) throw error;
  return data as User;
}
