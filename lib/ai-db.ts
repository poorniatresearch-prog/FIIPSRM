import { getSupabase } from "@/lib/supabase";
import type { PublicAiProvider, StoredAiProvider } from "@/lib/ai";

const publicColumns = "name, address, model, hint, active";
const storedColumns = "name, address, model, secret, hint, active";

type ProviderRow = {
  name: string;
  address: string;
  model: string;
  hint: string;
  active: boolean;
};

type StoredProviderRow = ProviderRow & {
  secret: string;
};

function toPublicProvider(row: ProviderRow): PublicAiProvider {
  return {
    name: row.name,
    address: row.address,
    model: row.model,
    hint: row.hint,
    active: Boolean(row.active),
  };
}

function toStoredProvider(row: StoredProviderRow): StoredAiProvider {
  return {
    ...toPublicProvider(row),
    secret: row.secret,
  };
}

export async function listAiProviders(): Promise<PublicAiProvider[]> {
  const { data, error } = await getSupabase()
    .from("ai_providers")
    .select(publicColumns)
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => toPublicProvider(row as ProviderRow));
}

export async function getAiProvider(
  name: string,
): Promise<StoredAiProvider | null> {
  const { data, error } = await getSupabase()
    .from("ai_providers")
    .select(storedColumns)
    .eq("name", name)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toStoredProvider(data as StoredProviderRow) : null;
}

export async function getActiveAiProvider(): Promise<StoredAiProvider | null> {
  const { data, error } = await getSupabase()
    .from("ai_providers")
    .select(storedColumns)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toStoredProvider(data as StoredProviderRow) : null;
}

export async function saveAiProvider(input: {
  name: string;
  address: string;
  model: string;
  secret: string;
  hint: string;
}): Promise<PublicAiProvider> {
  const existing = await getAiProvider(input.name);

  if (existing) {
    const { data, error } = await getSupabase()
      .from("ai_providers")
      .update({
        address: input.address,
        model: input.model,
        secret: input.secret,
        hint: input.hint,
      })
      .eq("name", input.name)
      .select(publicColumns)
      .single();

    if (error) throw new Error(error.message);
    return toPublicProvider(data as ProviderRow);
  }

  const { data, error } = await getSupabase()
    .from("ai_providers")
    .insert({
      name: input.name,
      address: input.address,
      model: input.model,
      secret: input.secret,
      hint: input.hint,
      active: false,
    })
    .select(publicColumns)
    .single();

  if (error) throw new Error(error.message);
  return toPublicProvider(data as ProviderRow);
}

export async function setActiveAiProvider(
  name: string,
): Promise<PublicAiProvider[]> {
  const provider = await getAiProvider(name);
  if (!provider) throw new Error("Provider not found");

  const { error: offError } = await getSupabase()
    .from("ai_providers")
    .update({ active: false })
    .neq("name", name);

  if (offError) throw new Error(offError.message);

  const { error: onError } = await getSupabase()
    .from("ai_providers")
    .update({ active: true })
    .eq("name", name);

  if (onError) throw new Error(onError.message);

  return listAiProviders();
}

export async function turnOffAi(): Promise<PublicAiProvider[]> {
  const { error } = await getSupabase()
    .from("ai_providers")
    .update({ active: false })
    .eq("active", true);

  if (error) throw new Error(error.message);
  return listAiProviders();
}

export async function removeAiProvider(name: string): Promise<boolean> {
  const { data, error } = await getSupabase()
    .from("ai_providers")
    .delete()
    .eq("name", name)
    .select("name");

  if (error) throw new Error(error.message);
  return (data ?? []).length > 0;
}
