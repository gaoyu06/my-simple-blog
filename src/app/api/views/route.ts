import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { visitorId } from "@/lib/visitor";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  const id = await request.text();
  if (!id || id.length > 64) return new Response(null, { status: 400 });
  const visitor = await visitorId(request);
  const article = await db.$transaction(async (tx) => {
    const where = { id, status: "PUBLISHED" } as const;
    const select = { viewCount: true };
    const current = await tx.article.findUnique({ where, select });
    if (!current || !visitor) return current;

    const key = createHash("sha256").update(visitor + ":" + id).digest("hex");
    const now = new Date();
    // An indexed expiry sweep also removes keys for articles never revisited.
    await tx.articleRead.deleteMany({ where: { expiresAt: { lte: now } } });
    const claim = await tx.articleRead.createMany({
      data: [{ key, expiresAt: new Date(now.getTime() + 86400000) }],
      skipDuplicates: true,
    });
    // Read again after a concurrent insert has committed its increment.
    if (!claim.count) return tx.article.findUnique({ where, select });
    return tx.article.update({ where, data: { viewCount: { increment: 1 } }, select });
  });
  return article ? Response.json(article) : new Response(null, { status: 404 });
}
