import { NextResponse } from "next/server";
import { turnOffAi } from "@/lib/ai-db";

export async function POST() {
  try {
    const providers = await turnOffAi();
    return NextResponse.json(providers);
  } catch (error) {
    console.error(
      "Failed to turn AI off:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not turn AI off. Please try again." },
      { status: 500 },
    );
  }
}
