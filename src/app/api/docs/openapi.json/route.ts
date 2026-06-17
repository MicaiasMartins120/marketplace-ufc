import { NextResponse } from "next/server";
import { openApiSpec } from "@/lib/swagger/openapi";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(openApiSpec, {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
