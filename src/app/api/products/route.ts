import { NextRequest } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { createProductSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  ok,
  created,
  serverError,
  unprocessable,
  forbidden,
  formatZodErrors,
} from "@/lib/api-response";

// GET /api/products
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q");
    const category = searchParams.get("category");
    const campus = searchParams.get("campus");
    const min = searchParams.get("min");
    const max = searchParams.get("max");
    const sort = searchParams.get("sort") ?? "recent";
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));
    const from = (page - 1) * limit;

    const supabase = await createAdminClient();

    let query = supabase
      .from("products")
      .select(
        "id, title, description, price, condition, exchange_allowed, campus, status, created_at, seller_id, category_id, product_images(id, url, order), categories(id, name, slug), users!seller_id(id, name, avatar_url, campus)",
        { count: "exact" }
      )
      .eq("status", "ACTIVE");

    if (q) {
      query = query.or(
        `title.ilike.%${q}%,description.ilike.%${q}%`
      );
    }

    if (category) {
      query = query.eq("categories.slug", category);
    }

    if (campus) {
      query = query.eq("campus", campus.toUpperCase());
    }

    if (min) query = query.gte("price", Number(min));
    if (max) query = query.lte("price", Number(max));

    switch (sort) {
      case "price_asc":
        query = query.order("price", { ascending: true, nullsFirst: false });
        break;
      case "price_desc":
        query = query.order("price", { ascending: false, nullsFirst: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
    }

    query = query.range(from, from + limit - 1);

    const { data, error, count } = await query;

    if (error) return serverError();

    return ok({
      products: data ?? [],
      pagination: {
        page,
        limit,
        total: count ?? 0,
        pages: Math.ceil((count ?? 0) / limit),
      },
    });
  } catch (err) {
    console.error("[products/get-all]", err);
    return serverError();
  }
}

// POST /api/products
export async function POST(request: NextRequest) {
  try {
    const currentUser = await requireAuth();
    const limited = enforceRateLimit(request, {
      key: "products:create",
      limit: 20,
      windowMs: 60 * 60 * 1000,
      identity: currentUser.id,
    });
    if (limited) return limited;

    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);

    if (!parsed.success) {
      return unprocessable(formatZodErrors(parsed.error.issues));
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("products")
      .insert({
        ...parsed.data,
        seller_id: currentUser.id,
        whatsapp_contact: currentUser.whatsapp,
        status: "ACTIVE",
      })
      .select("*, product_images(*), categories(*)")
      .single();

    if (error) return serverError();
    return created(data);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return forbidden();
    console.error("[products/post]", err);
    return serverError();
  }
}
