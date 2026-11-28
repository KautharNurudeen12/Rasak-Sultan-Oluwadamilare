// Cart and order logic. No page code here, so it can be tested with Node.
const Cart = (() => {
  const MAX_QTY = 20;
  const find = (products, id) => products.find((p) => p.id === id);

  // Printing details: capital letters for the name, up to two digits for the number.
  const printName = (value) => String(value || "").toUpperCase().replace(/[^A-Z .'-]/g, "").trim().slice(0, 12);
  const printNumber = (value) => String(value || "").replace(/\D/g, "").slice(0, 2);
  const printed = (item) => Boolean(item.name || item.number);
  // Same jersey, size and printing means the same cart line.
  const key = (item) => [item.id, item.size, item.name || "", item.number || ""].join("|");

  // Drop anything saved earlier that no longer matches the catalogue.
  function clean(items, products) {
    if (!Array.isArray(items)) return [];
    return items.filter((item) => {
      const product = item && find(products, item.id);
      return product && product.sizes.includes(item.size) &&
        Number.isInteger(item.qty) && item.qty > 0 && item.qty <= MAX_QTY;
    }).map(({ id, size, qty, name, number }) => {
      const allowed = find(products, id).printable !== false;
      return { id, size, qty, name: allowed ? printName(name) : "", number: allowed ? printNumber(number) : "" };
    });
  }

  function add(items, id, size, print = {}) {
    const item = { id, size, qty: 1, name: printName(print.name), number: printNumber(print.number) };
    return items.some((i) => key(i) === key(item)) ? change(items, key(item), 1) : [...items, item];
  }

  function change(items, itemKey, step) {
    return items
      .map((i) => (key(i) === itemKey ? { ...i, qty: Math.min(i.qty + step, MAX_QTY) } : i))
      .filter((i) => i.qty > 0);
  }

  const unitPrice = (item, products, printFee = 0) =>
    find(products, item.id).price + (printed(item) ? printFee : 0);
  const printLabel = (item) =>
    printed(item) ? `, print: ${[item.name, item.number].filter(Boolean).join(" ")}` : "";

  const count = (items) => items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = (items, products, printFee) =>
    items.reduce((sum, i) => sum + unitPrice(i, products, printFee) * i.qty, 0);
  const money = (n) => "₦" + n.toLocaleString("en-NG");

  function orderMessage({ items, products, customer, area, storeName, reference, printFee }) {
    const sub = subtotal(items, products, printFee);
    const lines = items.map((i) => {
      const p = find(products, i.id);
      return `- ${i.qty} x ${p.name}, size ${i.size}${printLabel(i)}: ${money(unitPrice(i, products, printFee) * i.qty)}`;
    });
    return [
      `Hello ${storeName}, I want to order:`,
      ...lines,
      `Jerseys: ${money(sub)}`,
      `Delivery (${area.name}): ${money(area.fee)}`,
      `Total: ${money(sub + area.fee)}`,
      "",
      `Name: ${customer.name}`,
      `Phone: ${customer.phone}`,
      `Address: ${customer.address}`,
      reference ? `Paystack reference: ${reference}` : "Payment: to be arranged",
    ].join("\n");
  }

  // Accepts 08012345678 or +2348012345678, with or without spaces.
  const validPhone = (value) => /^(0|\+?234)[789][01]\d{8}$/.test(value.replace(/[\s-]/g, ""));

  return { clean, add, change, key, printName, printNumber, printLabel, unitPrice, count, subtotal, money, orderMessage, validPhone };
})();

if (typeof module !== "undefined") module.exports = Cart;
