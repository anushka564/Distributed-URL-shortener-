import { findAndCountClick } from "@/lib/links";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[A-Za-z0-9_-]{11}$/.test(code)) {
    return new Response("Link not found", { status: 404 });
  }

  try {
    const destination = await findAndCountClick(code);
    if (!destination) return new Response("Link not found or expired", { status: 404 });
    return Response.redirect(destination, 302);
  } catch (error) {
    console.error("Unable to resolve short link", error);
    return new Response("Link service temporarily unavailable", { status: 503 });
  }
}
