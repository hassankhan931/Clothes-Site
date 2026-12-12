import assert from "node:assert/strict";
import test from "node:test";
import {
  isCurrentAuthVersion,
  isValidAuthVersion,
} from "../app/lib/auth-version.mjs";

test("keeps existing sessions valid for users without an auth version", () => {
  assert.equal(isCurrentAuthVersion(0, undefined), true);
  assert.equal(isCurrentAuthVersion(1, undefined), false);
});

test("invalidates old sessions after a role change and accepts a fresh login", () => {
  assert.equal(isCurrentAuthVersion(0, 1), false);
  assert.equal(isCurrentAuthVersion(1, 1), true);
});

test("rejects malformed auth versions", () => {
  for (const value of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, null]) {
    assert.equal(isValidAuthVersion(value), false);
  }
  assert.equal(isCurrentAuthVersion(0, null), false);
});
