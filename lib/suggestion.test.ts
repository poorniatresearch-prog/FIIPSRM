import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

type SuggestionModule = typeof import("./suggestion");

const load = createRequire(import.meta.url);
const { checkSuggestion } = load("./suggestion.ts") as SuggestionModule;

test('"High" is kept', () => {
  assert.equal(checkSuggestion({ priority: "High" }), "High");
  assert.equal(checkSuggestion("High"), "High");
});

test('"URGENT" is dropped', () => {
  assert.equal(checkSuggestion({ priority: "URGENT" }), null);
});

test("no answer gives nothing", () => {
  assert.equal(checkSuggestion(null), null);
  assert.equal(checkSuggestion({}), null);
  assert.equal(checkSuggestion(undefined), null);
});
