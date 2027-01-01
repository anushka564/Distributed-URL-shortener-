import { NextResponse } from "next/server";
import { createLink, validateDestination, type Expiration } from "@/lib/links";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body with a url field." }, { status: 400 });
  }

  const requestBody = body as { url?: unknown; expiresIn?: unknown } | null;
  const destination = validateDestination(requestBody?.url);
  if (!destination) {
    return NextResponse.json(
      { error: "Enter a valid http or https URL (up to 2,048 characters)." },
      { status: 400 },
    );
  }

  const expiresIn = requestBody?.expiresIn ?? "never";
  if (expiresIn !== "never" && expiresIn !== "1d" && expiresIn !== "7d" && expiresIn !== "30d") {
    return NextResponse.json({ error: "Choose a supported expiration time." }, { status: 400 });
  }

  try {
    const link = await createLink(destination, expiresIn as Expiration);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? new URL(request.url).origin;
    return NextResponse.json({
      code: link.code,
      destination: link.destination,
      expiresAt: link.expires_at,
      shortUrl: new URL(`/${link.code}`, baseUrl).toString(),
    }, { status: 201 });
  } catch (error) {
    console.error("Unable to create short link", error);
    return NextResponse.json({ error: "Could not create the link. Try again." }, { status: 500 });
  }
}
