const SEARCH_FIELDS = [
  "name",
  "title",
  "slug",
  "category",
  "subcategory",
  "subCategory",
  "fabric",
  "description",
  "colors.name",
  "sizes",
  "badge",
  "tags",
  "keywords",
];

const MAX_SEARCH_TOKENS = 6;

export function normalizeProductSearchText(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function getTokens(value) {
  return [
    ...new Set(
      normalizeProductSearchText(value)
        .split(" ")
        .filter(Boolean)
        .slice(0, MAX_SEARCH_TOKENS),
    ),
  ];
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getQueryPatterns(token) {
  if (token.length < 4) return [token];

  const grams = [];
  for (let index = 0; index <= token.length - 3; index += 1) {
    grams.push(token.slice(index, index + 3));
  }
  if (grams.length <= 6) return [...new Set(grams)];

  const positions = [
    0,
    1,
    Math.floor((grams.length - 1) / 2),
    grams.length - 3,
    grams.length - 2,
    grams.length - 1,
  ];
  return [...new Set(positions.map((position) => grams[position]))];
}

export function buildProductSearchFilter(query) {
  const tokens = getTokens(query);
  if (!tokens.length) return null;

  const tokenFilters = tokens.map((token) => {
    if (token.length === 1) {
      return {
        sizes: { $regex: `^${escapeRegex(token)}$`, $options: "i" },
      };
    }

    return {
      $or: getQueryPatterns(token).flatMap((pattern) =>
        SEARCH_FIELDS.map((field) => ({
          [field]: { $regex: escapeRegex(pattern), $options: "i" },
        })),
      ),
    };
  });

  return {
    kind: { $ne: "system" },
    status: "active",
    $and: tokenFilters,
  };
}

function levenshteinDistance(left, right, limit) {
  if (Math.abs(left.length - right.length) > limit) return limit + 1;

  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    const current = [leftIndex];
    let rowMinimum = leftIndex;
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const cost =
        left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
      const distance = Math.min(
        previous[rightIndex] + 1,
        current[rightIndex - 1] + 1,
        previous[rightIndex - 1] + cost,
      );
      current.push(distance);
      rowMinimum = Math.min(rowMinimum, distance);
    }
    if (rowMinimum > limit) return limit + 1;
    previous = current;
  }
  return previous[right.length];
}

function asText(value) {
  if (Array.isArray(value)) return value.map(asText).join(" ");
  if (value && typeof value === "object") {
    return Object.values(value).map(asText).join(" ");
  }
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : "";
}

function getSearchableFields(product) {
  return [
    { value: product.name || product.title, weight: 12 },
    { value: product.slug, weight: 9 },
    {
      value: [product.category, product.subcategory, product.subCategory],
      weight: 10,
    },
    { value: product.fabric, weight: 9 },
    { value: product.description, weight: 3 },
    { value: [product.colors, product.sizes], weight: 8 },
    { value: [product.badge, product.tags, product.keywords], weight: 7 },
  ].map(({ value, weight }) => {
    const text = normalizeProductSearchText(asText(value));
    return { text, words: text.split(" ").filter(Boolean), weight };
  });
}

function scoreWord(queryToken, productWord, weight) {
  if (queryToken === productWord) return weight + 12;
  if (queryToken.length === 1 || productWord.length === 1) return 0;
  if (productWord.includes(queryToken)) {
    return weight + (productWord.startsWith(queryToken) ? 8 : 5);
  }
  if (
    queryToken.startsWith(productWord) &&
    productWord.length >= 3 &&
    queryToken.length - productWord.length <= 2
  ) {
    return weight + 3;
  }

  const maxDistance = queryToken.length >= 8 ? 2 : queryToken.length >= 4 ? 1 : 0;
  if (!maxDistance) return 0;
  const distance = levenshteinDistance(queryToken, productWord, maxDistance);
  return distance <= maxDistance ? weight + 4 - distance : 0;
}

export function rankProductSearchResults(products, query) {
  const normalizedQuery = normalizeProductSearchText(query);
  const tokens = getTokens(query);
  if (!tokens.length) return [];

  return products
    .map((product, index) => {
      const fields = getSearchableFields(product);
      let score = 0;
      for (const token of tokens) {
        let bestTokenScore = 0;
        for (const field of fields) {
          for (const word of field.words) {
            bestTokenScore = Math.max(
              bestTokenScore,
              scoreWord(token, word, field.weight),
            );
          }
        }
        if (!bestTokenScore) return null;
        score += bestTokenScore;
      }

      const name = normalizeProductSearchText(
        product.name || product.title || "",
      );
      if (normalizedQuery && name.includes(normalizedQuery)) score += 20;
      return { product, score, index };
    })
    .filter(Boolean)
    .sort(
      (left, right) =>
        right.score - left.score || left.index - right.index,
    )
    .map(({ product }) => product);
}
