export const AI_PROVIDER_NAMES = ["Victopia", "Gemini", "Other"] as const;

export type AiProviderName = (typeof AI_PROVIDER_NAMES)[number];

export const AI_PROVIDER_ADDRESSES: Record<"Victopia" | "Gemini", string> = {
  Victopia: "https://llm.victopialabs.com/v1",
  Gemini: "https://generativelanguage.googleapis.com/v1beta/openai",
};

export type PublicAiProvider = {
  name: string;
  address: string;
  model: string;
  hint: string;
  active: boolean;
};

export type StoredAiProvider = PublicAiProvider & {
  secret: string;
};

export function isHttpsAddress(address: string): boolean {
  const value = address.trim();
  if (!value.startsWith("https://")) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.length > 0;
  } catch {
    return false;
  }
}

export function cleanAddress(address: string): string {
  return address.trim().replace(/\/+$/, "");
}

export function resolveProviderAddress(
  name: string,
  address: string,
): string | null {
  if (name === "Victopia") return AI_PROVIDER_ADDRESSES.Victopia;
  if (name === "Gemini") return AI_PROVIDER_ADDRESSES.Gemini;
  if (name === "Other") {
    const cleaned = cleanAddress(address);
    return isHttpsAddress(cleaned) ? cleaned : null;
  }
  return null;
}
