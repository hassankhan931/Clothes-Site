import assert from "node:assert/strict";
import test from "node:test";
import { validateContactMessage } from "../app/lib/contact-validation.mjs";
import {
  AVAILABLE_PAYMENT_METHOD_IDS,
  isAvailablePaymentMethod,
} from "../app/lib/payment-methods.mjs";
import {
  getProductImageUrls,
  validateProductInput,
} from "../app/lib/product-validation.js";
import { getColorLabel, isHexColor } from "../app/lib/color-label.mjs";
import {
  isValidBagQuantity,
  MAX_BAG_QUANTITY,
} from "../app/lib/commerce-validation.mjs";

const productDetails = {
  name: "Test product",
  slug: "test-product",
  description: "Test description",
  category: "dresses",
  images: ["https://images.example.com/product.jpg"],
  fabric: "Cotton",
  price: 1000,
  salePrice: null,
  sizes: ["M"],
  colors: [],
  stock: 3,
};

test("accepts HTTPS image URLs and allows products with no images", () => {
  assert.deepEqual(validateProductInput(productDetails).value.images, [
    "https://images.example.com/product.jpg",
  ]);
  assert.deepEqual(
    validateProductInput({ ...productDetails, images: [] }).value.images,
    [],
  );
  assert.equal(validateProductInput(productDetails).value.fabric, "Cotton");
});

test("keeps image URLs compatible with older single-image product records", () => {
  assert.deepEqual(
    getProductImageUrls({ image: "https://images.example.com/legacy.jpg" }),
    ["https://images.example.com/legacy.jpg"],
  );
  assert.deepEqual(
    getProductImageUrls({
      image: "https://images.example.com/legacy.jpg",
      images: [],
    }),
    [],
  );
});

test("rejects unsafe or invalid image URLs and validates fabric length", () => {
  for (const image of [
    "http://images.example.com/product.jpg",
    "//images.example.com/product.jpg",
    "https://user:password@images.example.com/product.jpg",
    "not-a-url",
  ]) {
    assert.ok(validateProductInput({ ...productDetails, images: [image] }).error);
  }
  assert.ok(
    validateProductInput({
      ...productDetails,
      fabric: "x".repeat(101),
    }).error,
  );
});

test("validates and preserves image URLs for each color variant", () => {
  const colors = [
    {
      name: "Red",
      hex: "#ff0000",
      images: [
        "https://images.example.com/red-front.jpg",
        "https://images.example.com/red-back.jpg",
      ],
    },
    { name: "Black", hex: "#000000" },
  ];
  assert.deepEqual(
    validateProductInput({ ...productDetails, colors }).value.colors,
    [
      { name: "Red", hex: "#FF0000", images: colors[0].images },
      { name: "Black", hex: "#000000", images: [] },
    ],
  );
  assert.ok(
    validateProductInput({
      ...productDetails,
      colors: [{ name: "Red", hex: "#ff0000", images: ["javascript:alert(1)"] }],
    }).error,
  );
  assert.ok(
    validateProductInput({
      ...productDetails,
      colors: [
        {
          name: "Red",
          hex: "#ff0000",
          images: Array(11).fill("https://images.example.com/red.jpg"),
        },
      ],
    }).error,
  );
});

test("derives labels only for exact known HEX colors and validates HEX input", () => {
  assert.equal(getColorLabel("#ff0000"), "Red");
  assert.equal(getColorLabel("#000000"), "Black");
  assert.equal(getColorLabel("#FCFAF6"), "#FCFAF6");
  assert.equal(isHexColor("#12aBcF"), true);
  assert.equal(isHexColor("12aBcF"), false);
  assert.equal(isHexColor("#12345G"), false);
});

test("only Cash on Delivery is available for new orders", () => {
  assert.deepEqual(AVAILABLE_PAYMENT_METHOD_IDS, ["cod"]);
  assert.equal(isAvailablePaymentMethod("cod"), true);
  assert.equal(isAvailablePaymentMethod("easypaisa"), false);
  assert.equal(isAvailablePaymentMethod("nayapay"), false);
  assert.equal(isAvailablePaymentMethod("sadapay"), false);
});

test("validates and normalizes contact submissions", () => {
  const result = validateContactMessage({
    name: "  Customer  ",
    email: " CUSTOMER@EXAMPLE.COM ",
    subject: "Order enquiry",
    message: "  Please contact me.  ",
    submissionId: "123e4567-e89b-42d3-a456-426614174000",
  });
  assert.deepEqual(result.value, {
    name: "Customer",
    email: "customer@example.com",
    subject: "Order enquiry",
    message: "Please contact me.",
    submissionId: "123e4567-e89b-42d3-a456-426614174000",
  });
  assert.ok(
    validateContactMessage({
      name: "Customer",
      email: "not-an-email",
      subject: "Unrecognized",
      message: "",
      submissionId: "invalid",
    }).error,
  );
});

test("validates bag quantities against the checkout limit", () => {
  assert.equal(isValidBagQuantity(1), true);
  assert.equal(isValidBagQuantity(MAX_BAG_QUANTITY), true);
  assert.equal(isValidBagQuantity(0), false);
  assert.equal(isValidBagQuantity(0, { allowZero: true }), true);
  assert.equal(isValidBagQuantity(MAX_BAG_QUANTITY + 1), false);
  assert.equal(isValidBagQuantity(1.5), false);
});
