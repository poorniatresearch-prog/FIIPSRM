import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

type SearchModule = typeof import("./search");
type TicketsModule = typeof import("./tickets");

const load = createRequire(import.meta.url);
const { searchTickets } = load("./search.ts") as SearchModule;
const { tickets } = load("./tickets.ts") as TicketsModule;

test('searching "lab" finds the Lab ticket and only that one', () => {
  const results = searchTickets(tickets, "lab");

  assert.equal(results.length, 1);
  assert.match(results[0].title, /Lab/);
});
