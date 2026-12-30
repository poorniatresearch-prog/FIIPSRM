import { NextResponse } from "next/server";
import {
  AI_PROVIDER_NAMES,
  type AiProviderName,
  resolveProviderAddress,
} from "@/lib/ai";
import { listAiProviders, saveAiProvider } from "@/lib/ai-db";
import { encryptSecret } from "@/lib/ai-secret";

export async function GET() {
  try {
    return NextResponse.json(await listAiProviders());
  } catch (error) {
    console.error(
      "Failed to load AI settings:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not load AI settings." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const input = (body ?? {}) as {
    name?: unknown;
    address?: unknown;
    model?: unknown;
    apiKey?: unknown;
  };

  if (
    typeof input.name !== "string" ||
    !AI_PROVIDER_NAMES.includes(input.name as AiProviderName)
  ) {
    return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
  }

  const name = input.name;
  const address = resolveProviderAddress(
    name,
    typeof input.address === "string" ? input.address : "",
  );

  if (!address) {
    return NextResponse.json(
      { error: "Address must start with https://" },
      { status: 400 },
    );
  }

  if (typeof input.model !== "string" || input.model.trim() === "") {
    return NextResponse.json(
      { error: "Please choose a model" },
      { status: 400 },
    );
  }

  if (typeof input.apiKey !== "string" || input.apiKey.trim() === "") {
    return NextResponse.json(
      { error: "Please paste an API key" },
      { status: 400 },
    );
  }

  const apiKey = input.apiKey.trim();
  const model = input.model.trim();
  const hint = apiKey.slice(-4);

  let secret: string;
  try {
    secret = encryptSecret(apiKey);
  } catch (error) {
    console.error(
      "Could not encrypt AI key:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      {
        error:
          "Could not save settings. Make sure SETTINGS_SECRET is set in Vercel as 64 hex characters.",
      },
      { status: 500 },
    );
  }

  try {
    const provider = await saveAiProvider({
      name,
      address,
      model,
      secret,
      hint,
    });
    return NextResponse.json(provider, { status: 201 });
  } catch (error) {
    console.error(
      "Failed to save AI settings:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not save settings. Please try again." },
      { status: 500 },
    );
  }
}
