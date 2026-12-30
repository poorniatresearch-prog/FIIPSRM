import { NextResponse } from "next/server";
import { cleanAddress, isHttpsAddress } from "@/lib/ai";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const input = (body ?? {}) as { address?: unknown; apiKey?: unknown };

  if (typeof input.address !== "string" || !isHttpsAddress(input.address)) {
    return NextResponse.json(
      { error: "Address must start with https://" },
      { status: 400 },
    );
  }

  if (typeof input.apiKey !== "string" || input.apiKey.trim() === "") {
    return NextResponse.json(
      { error: "Please paste an API key" },
      { status: 400 },
    );
  }

  const address = cleanAddress(input.address);
  const apiKey = input.apiKey.trim();

  let response: Response;
  try {
    response = await fetch(`${address}/models`, {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(20000),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      {
        error: timedOut
          ? "The provider took too long to answer."
          : "Could not reach the provider. Check the address and try again.",
      },
      { status: 502 },
    );
  }

  if (response.status === 401 || response.status === 403) {
    return NextResponse.json(
      { error: "The API key was refused by the provider." },
      { status: 400 },
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: "The provider refused the key check. Please try again." },
      { status: 400 },
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return NextResponse.json(
      { error: "The provider returned an invalid model list." },
      { status: 502 },
    );
  }

  const rawModels =
    typeof payload === "object" &&
    payload !== null &&
    Array.isArray((payload as { data?: unknown }).data)
      ? (payload as { data: unknown[] }).data
      : [];

  const models = Array.from(
    new Set(
      rawModels
        .map((item) => {
          if (typeof item === "string") return item;
          if (
            typeof item === "object" &&
            item !== null &&
            typeof (item as { id?: unknown }).id === "string"
          ) {
            return (item as { id: string }).id;
          }
          return "";
        })
        .filter((id) => id.length > 0),
    ),
  );

  if (models.length === 0) {
    return NextResponse.json(
      { error: "No models were returned. Check the key and address." },
      { status: 400 },
    );
  }

  return NextResponse.json({ models });
}
