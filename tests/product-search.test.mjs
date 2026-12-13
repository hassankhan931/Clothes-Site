import assert from "node:assert/strict";
import test from "node:test";
import {
  buildProductSearchFilter,
  normalizeProductSearchText,
  rankProductSearchResults,
} from "../app/lib/product-search.mjs";

const products = [
  {
    name: "Safa Embroidered Suit",
    slug: "safa-embroidered-suit",
    category: "eastern-wear",
    subcategory: "occasion-wear",
    fabric: "Chiffon",
    description: "A formal three piece suit with delicate floral needlework.",
    colors: [{ name: "Ivory", hex: "#FCFAF6" }],
    sizes: ["S", "M", "L"],
  },
  {
    name: "Noor Everyday Kurta",
    slug: "noor-everyday-kurta",
    category: "eastern-wear",
    fabric: "Cotton",
    description: "A comfortable everyday kurta.",
    colors: [{ name: "Navy", hex: "#123456" }],
    sizes: ["M", "L"],
  },
];

test("normalizes case, accents, punctuation, and repeated whitespace", () => {
  assert.equal(
    normalizeProductSearchText("  Éastern-Wear   CO-ORD "),
    "eastern wear co ord",
  );
});

test("matches product names, partial words, spelling variations, and combined terms", () => {
  assert.equal(
    rankProductSearchResults(products, "  SAFA   embroidered ")[0].slug,
    "safa-embroidered-suit",
  );
  assert.equal(
    rankProductSearchResults(products, "embrodered")[0].slug,
    "safa-embroidered-suit",
  );
  assert.equal(
    rankProductSearchResults(products, "kur")[0].slug,
    "noor-everyday-kurta",
  );
});

test("matches category, subcategory, fabric, color, size, and descriptions", () => {
  for (const term of [
    "occasion",
    "chiffon",
    "ivory",
    "S",
    "needlework",
  ]) {
    assert.equal(
      rankProductSearchResults(products, term)[0]?.slug,
      "safa-embroidered-suit",
      `expected a result for ${term}`,
    );
  }
  assert.equal(
    rankProductSearchResults(products, "cotton navy")[0].slug,
    "noor-everyday-kurta",
  );
});

test("returns no fabricated results and creates bounded public search filters", () => {
  assert.deepEqual(rankProductSearchResults(products, "unrelated keyword"), []);
  assert.equal(buildProductSearchFilter("   "), null);
  assert.deepEqual(buildProductSearchFilter("S"), {
    kind: { $ne: "system" },
    status: "active",
    $and: [{ sizes: { $regex: "^s$", $options: "i" } }],
  });
  assert.equal(buildProductSearchFilter(".*"), null);
});
