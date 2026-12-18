import { cookies } from "next/headers";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function visitorId(request: Request) {
  const jar = await cookies();
  const current = jar.get("blog-visitor")?.value;
  if (current && uuid.test(current)) return current.toLowerCase();

  // Both beacons can arrive before the first response sets the cookie.
  const id = request.headers.get("x-blog-visitor")?.toLowerCase();
  if (!id || !uuid.test(id)) return null;
  jar.set("blog-visitor", id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: 365 * 86400,
  });
  return id;
}
