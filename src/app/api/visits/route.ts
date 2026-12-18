import { db } from "@/lib/db";
import { visitorId } from "@/lib/visitor";

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  const id = await visitorId(request);

  const totals = await db.$transaction(async (tx) => {
    // A browser without persistent storage contributes only a page view.
    const added = id ? await tx.siteVisitor.createMany({ data: [{ id }], skipDuplicates: true }) : { count: 0 };
    return tx.siteStats.update({
      where: { id: 1 },
      data: { visits: { increment: 1 }, visitors: { increment: added.count } },
      select: { visits: true, visitors: true },
    });
  });
  return Response.json(totals);
}
