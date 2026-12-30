import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AiSettings } from "@/components/ai-settings";
import type { PublicAiProvider } from "@/lib/ai";
import { listAiProviders } from "@/lib/ai-db";

async function SettingsFromDatabase() {
  await connection();

  let providers: PublicAiProvider[] | null = null;
  let failed = false;

  try {
    providers = await listAiProviders();
  } catch (error) {
    failed = true;
    console.error(
      "Failed to load AI settings:",
      error instanceof Error ? error.message : error,
    );
  }

  if (failed || !providers) {
    return (
      <p className="mt-6 rounded-lg border border-gray-200 px-4 py-6 text-center text-sm text-gray-600">
        Could not load AI settings. Please try again.
      </p>
    );
  }

  return <AiSettings initialProviders={providers} />;
}

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-10 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Back to list
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-blue-600">
          AI Settings
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Choose a provider, paste an API key and pick a model.
        </p>

        <Suspense
          fallback={
            <p className="mt-6 rounded-lg border border-gray-200 px-4 py-6 text-center text-sm text-gray-600">
              Loading settings...
            </p>
          }
        >
          <SettingsFromDatabase />
        </Suspense>
      </div>
    </main>
  );
}
