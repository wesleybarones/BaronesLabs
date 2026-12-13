import { NextResponse } from "next/server";
import { getProductsByIds } from "@/lib/queries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const ids = (body as { ids?: unknown })?.ids;
  if (!Array.isArray(ids)) return NextResponse.json({ error: "ids obrigatório" }, { status: 400 });
  const valid = [...new Set(ids.filter((x): x is string => typeof x === "string" && UUID.test(x)))].slice(0, 100);
  const products = await getProductsByIds(valid);
  return NextResponse.json(products, { headers: { "Cache-Control": "no-store" } });
}
