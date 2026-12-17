import { buildCards } from "@/lib/content/catalog";

export const dynamic = "force-static";

export function GET() {
  return Response.json(buildCards());
}
