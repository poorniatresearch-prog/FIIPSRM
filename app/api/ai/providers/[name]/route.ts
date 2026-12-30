import { NextResponse } from "next/server";
import {
  listAiProviders,
  removeAiProvider,
  setActiveAiProvider,
} from "@/lib/ai-db";

function getName(name: string): string {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const providerName = getName(name);

  try {
    const providers = await setActiveAiProvider(providerName);
    return NextResponse.json(providers);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "Provider not found") {
      return NextResponse.json(
        { error: "Provider not found" },
        { status: 404 },
      );
    }
    console.error(
      "Failed to activate AI provider:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not turn on this provider. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const providerName = getName(name);

  try {
    const removed = await removeAiProvider(providerName);
    if (!removed) {
      return NextResponse.json(
        { error: "Provider not found" },
        { status: 404 },
      );
    }
    return NextResponse.json(await listAiProviders());
  } catch (error) {
    console.error(
      "Failed to remove AI provider:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not remove this provider. Please try again." },
      { status: 500 },
    );
  }
}
