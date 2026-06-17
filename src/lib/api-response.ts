import { NextResponse } from "next/server";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function created<T>(data: T) {
  return ok(data, 201);
}

export function noContent() {
  return new NextResponse(null, { status: 204 });
}

export function badRequest(message: string, code?: string) {
  return NextResponse.json({ error: message, code }, { status: 400 });
}

export function unauthorized(message = "Não autenticado") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbidden(message = "Acesso negado") {
  return NextResponse.json({ error: message }, { status: 403 });
}

export function notFound(message = "Recurso não encontrado") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function conflict(message: string) {
  return NextResponse.json({ error: message }, { status: 409 });
}

export function unprocessable(errors: Record<string, string[]>) {
  return NextResponse.json({ error: "Dados inválidos", errors }, { status: 422 });
}

export function tooManyRequests(message = "Muitas requisições. Tente novamente em breve.") {
  return NextResponse.json({ error: message }, { status: 429 });
}

export function serverError(message = "Erro interno do servidor") {
  return NextResponse.json({ error: message }, { status: 500 });
}

/** Parse Zod errors into a flat Record<field, messages[]> */
export function formatZodErrors(issues: { path: readonly PropertyKey[]; message: string }[]) {
  const errors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key =
      issue.path
        .map((segment) => (typeof segment === "symbol" ? segment.description ?? segment.toString() : String(segment)))
        .join(".") || "_root";
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}
