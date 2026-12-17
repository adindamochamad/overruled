export function adfToText(node) {
  if (node == null) {
    return "";
  }
  if (typeof node === "string") {
    return node;
  }
  if (typeof node.text === "string") {
    return node.text;
  }
  if (Array.isArray(node.content)) {
    return node.content.map(adfToText).join(" ");
  }
  return "";
}
