const NAMED_HEX_COLORS = {
  "#000000": "Black",
  "#0000FF": "Blue",
  "#008000": "Green",
  "#800080": "Purple",
  "#808080": "Gray",
  "#FFC0CB": "Pink",
  "#FF0000": "Red",
  "#FFA500": "Orange",
  "#FFFF00": "Yellow",
  "#FFFFFF": "White",
};

export function isHexColor(value) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

export function getColorLabel(hex) {
  if (!isHexColor(hex)) return typeof hex === "string" ? hex : "";
  return NAMED_HEX_COLORS[hex.toUpperCase()] || hex.toUpperCase();
}
