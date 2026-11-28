// Cart and order logic. No page code here, so it can be tested with Node.
const Cart = (() => {
  const MAX_QTY = 20;
  const find = (products, id) => products.find((p) => p.id === id);

  // Drop anything saved earlier that no longer matches the catalogue.
  function clean(items, products) {
    if (!Array.isArray(items)) return [];
    return items.filter((item) => {
      const product = item && find(products, item.id);
      return product && product.sizes.includes(item.size) &&
        Number.isInteger(item.qty) && item.qty > 0 && item.qty <= MAX_QTY;
    });
  }

  function add(items, id, size) {
    const exists = items.some((i) => i.id === id && i.size === size);
    if (!exists) return [...items, { id, size, qty: 1 }];
    return change(items, id, size, 1);
  }

  function change(items, id, size, step) {
    return items
      .map((i) => (i.id === id && i.size === size ? { ...i, qty: Math.min(i.qty + step, MAX_QTY) } : i))
      .filter((i) => i.qty > 0);
  }

  const count = (items) => items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = (items, products) =>
    items.reduce((sum, i) => sum + find(products, i.id).price * i.qty, 0);
  const money = (n) => "₦" + n.toLocaleString("en-NG");

  function orderMessage({ items, products, customer, area, storeName, reference }) {
    const sub = subtotal(items, products);
    const lines = items.map((i) => {
      const p = find(products, i.id);
      return `- ${i.qty} x ${p.name}, size ${i.size}: ${money(p.price * i.qty)}`;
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

  return { clean, add, change, count, subtotal, money, orderMessage, validPhone };
})();

if (typeof module !== "undefined") module.exports = Cart;
