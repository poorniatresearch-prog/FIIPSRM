"use client";

import { useState, type FormEvent } from "react";
import {
  AI_PROVIDER_ADDRESSES,
  AI_PROVIDER_NAMES,
  type AiProviderName,
  type PublicAiProvider,
} from "@/lib/ai";

type BusyAction = "" | "check" | "save" | "use" | "off" | "remove";

export function AiSettings({
  initialProviders,
}: {
  initialProviders: PublicAiProvider[];
}) {
  const [providers, setProviders] =
    useState<PublicAiProvider[]>(initialProviders);

  const [name, setName] = useState<AiProviderName>("Victopia");
  const [address, setAddress] = useState(AI_PROVIDER_ADDRESSES.Victopia);
  const [apiKey, setApiKey] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [model, setModel] = useState("");
  const [busy, setBusy] = useState<BusyAction>("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refreshProviders() {
    try {
      const response = await fetch("/api/ai/providers", { cache: "no-store" });
      const data = await response.json().catch(() => null);
      if (response.ok && Array.isArray(data)) {
        setProviders(data);
      }
    } catch {
      // The save already succeeded; keep the current list if refresh fails.
    }
  }

  function handleProviderChange(value: AiProviderName) {
    setName(value);
    setAddress(value === "Other" ? "" : AI_PROVIDER_ADDRESSES[value]);
    setModels([]);
    setModel("");
    setMessage("");
    setError("");
  }

  async function handleCheckKey() {
    setMessage("");
    setError("");
    setModels([]);
    setModel("");

    if (apiKey.trim() === "") {
      setError("Please paste an API key.");
      return;
    }

    setBusy("check");
    try {
      const response = await fetch("/api/ai/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, apiKey }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "The key check failed. Please try again.");
        return;
      }

      const loaded = Array.isArray(data?.models) ? data.models : [];
      setModels(loaded);
      if (loaded.length === 0) {
        setError("No models were returned. Check the key and address.");
      } else {
        setMessage("Key works. Choose a model.");
      }
    } catch {
      setError("Could not check the key. Please try again.");
    } finally {
      setBusy("");
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (model.trim() === "") {
      setError("Check the key and choose a model first.");
      return;
    }
    if (apiKey.trim() === "") {
      setError("Please paste an API key.");
      return;
    }

    setBusy("save");
    try {
      const response = await fetch("/api/ai/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, address, model, apiKey }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not save settings. Please try again.");
        return;
      }

      setApiKey("");
      setMessage("Settings saved.");
      await refreshProviders();
    } catch {
      setError("Could not save settings. Please try again.");
    } finally {
      setBusy("");
    }
  }

  async function handleUse(providerName: string) {
    setMessage("");
    setError("");
    setBusy("use");
    try {
      const response = await fetch(
        `/api/ai/providers/${encodeURIComponent(providerName)}`,
        { method: "PATCH" },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not turn on this provider.");
        return;
      }

      setProviders(Array.isArray(data) ? data : []);
      setMessage(`${providerName} is now active.`);
    } catch {
      setError("Could not turn on this provider.");
    } finally {
      setBusy("");
    }
  }

  async function handleRemove(providerName: string) {
    setMessage("");
    setError("");
    setBusy("remove");
    try {
      const response = await fetch(
        `/api/ai/providers/${encodeURIComponent(providerName)}`,
        { method: "DELETE" },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not remove this provider.");
        return;
      }

      setProviders(Array.isArray(data) ? data : []);
      setMessage(`${providerName} removed.`);
    } catch {
      setError("Could not remove this provider.");
    } finally {
      setBusy("");
    }
  }

  async function handleTurnOff() {
    setMessage("");
    setError("");
    setBusy("off");
    try {
      const response = await fetch("/api/ai/off", { method: "POST" });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not turn AI off.");
        return;
      }

      setProviders(Array.isArray(data) ? data : []);
      setMessage("AI is turned off.");
    } catch {
      setError("Could not turn AI off.");
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <form
        onSubmit={handleSave}
        autoComplete="off"
        className="mt-6 space-y-4 rounded-lg border border-gray-200 p-4 text-sm"
      >
        <div>
          <label htmlFor="ai-provider" className="block text-gray-600">
            Provider
          </label>
          <select
            id="ai-provider"
            value={name}
            onChange={(event) =>
              handleProviderChange(event.target.value as AiProviderName)
            }
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none sm:w-56"
          >
            {AI_PROVIDER_NAMES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ai-address" className="block text-gray-600">
            Address
          </label>
          <input
            id="ai-address"
            name="ai-address"
            type="url"
            autoComplete="off"
            value={address}
            readOnly={name !== "Other"}
            onChange={(event) => {
              if (name === "Other") setAddress(event.target.value);
            }}
            placeholder="https://..."
            className={`mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none ${
              name !== "Other" ? "bg-gray-50 text-gray-600" : ""
            }`}
          />
        </div>

        <div>
          <label htmlFor="ai-api-key" className="block text-gray-600">
            API key
          </label>
          <input
            id="ai-api-key"
            name="ai-api-key"
            type="password"
            autoComplete="new-password"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            placeholder="Paste API key"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="ai-model" className="block text-gray-600">
            Model
          </label>
          <select
            id="ai-model"
            name="ai-model"
            autoComplete="new-password"
            value={model}
            disabled={models.length === 0}
            onChange={(event) => setModel(event.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none disabled:bg-gray-50 disabled:text-gray-500 sm:w-72"
          >
            <option value="">
              {models.length === 0
                ? "Check key to load models"
                : "Choose a model"}
            </option>
            {models.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCheckKey}
            disabled={busy !== ""}
            className="rounded-lg border border-blue-600 px-4 py-2 font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-60"
          >
            {busy === "check" ? "Checking..." : "Check key"}
          </button>
          <button
            type="submit"
            disabled={busy !== ""}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {busy === "save" ? "Saving..." : "Save"}
          </button>
          {message && <p className="font-medium text-blue-600">{message}</p>}
          {error && <p className="font-medium text-red-600">{error}</p>}
        </div>
      </form>

      <section className="mt-6 rounded-lg border border-gray-200 p-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-blue-600">
            Saved providers
          </h2>
          <button
            type="button"
            onClick={handleTurnOff}
            disabled={busy !== ""}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            {busy === "off" ? "Turning off..." : "Turn AI off"}
          </button>
        </div>

        {providers.length === 0 ? (
          <p className="mt-3 text-gray-600">No AI providers saved yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {providers.map((provider) => (
              <li
                key={provider.name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
              >
                <div>
                  <p className="font-medium text-blue-600">
                    {provider.name}
                    {provider.active ? " (active)" : ""}
                  </p>
                  <p className="text-gray-600">Model: {provider.model}</p>
                  <p className="text-gray-600">Key ending: {provider.hint}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleUse(provider.name)}
                    disabled={busy !== "" || provider.active}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {busy === "use" ? "Turning on..." : "Use this"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(provider.name)}
                    disabled={busy !== ""}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                  >
                    {busy === "remove" ? "Removing..." : "Remove"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
