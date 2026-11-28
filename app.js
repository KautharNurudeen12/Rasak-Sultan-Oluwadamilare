// Page behaviour: product list, product sheet, cart and checkout.
(() => {
  const $ = (selector) => document.querySelector(selector);
  const STORAGE_KEY = "rsd-cart";
  const sheet = $("#sheet");
  const body = $("#sheet-body");
  let items = load();
  let category = "All";

  // Small helper to build elements safely (text is never treated as HTML).
  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(Boolean));
    return node;
  }
  const button = (text, onclick, className = "btn") => el("button", { type: "button", textContent: text, onclick, className });
  const productById = (id) => PRODUCTS.find((p) => p.id === id);
  const photo = (p) => el("img", { src: p.image, alt: p.name, className: "photo", loading: "lazy" });

  const subtotal = () => Cart.subtotal(items, PRODUCTS, CONFIG.printFee);

  function load() {
    try { return Cart.clean(JSON.parse(localStorage.getItem(STORAGE_KEY)), PRODUCTS); }
    catch { return []; }
  }
  function save(next) {
    items = next;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* storage blocked */ }
    document.querySelectorAll(".cart-count").forEach((node) => { node.textContent = Cart.count(items); });
  }

  const card = (p) => el("li", {},
    el("button", { type: "button", className: "btn card", onclick: () => showProduct(p) },
      photo(p),
      el("span", { className: "name", textContent: p.name }),
      el("span", { className: "price", textContent: Cart.money(p.price) })));

  let toastTimer;
  function toast(message) {
    $("#toast-text").textContent = message;
    $("#toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $("#toast").hidden = true; }, 4000);
  }

  function renderHome() {
    $("#featured").replaceChildren(...PRODUCTS.filter((p) => p.featured).map(card));
    $("#delivery-list").replaceChildren(...CONFIG.deliveryAreas.map((a) => el("li", {},
      el("span", { textContent: a.name }),
      el("b", { className: "price", textContent: Cart.money(a.fee) }))));
    $("#print-fee").textContent = Cart.money(CONFIG.printFee);
    const chat = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(`Hello ${CONFIG.storeName}, I have a question.`)}`;
    document.querySelectorAll(".chat-link").forEach((link) => { link.href = chat; });
  }

  function renderFilters() {
    const names = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
    $("#filters").replaceChildren(...names.map((name) => {
      const chip = button(name, () => { category = name; renderFilters(); renderProducts(); });
      chip.setAttribute("aria-pressed", String(name === category));
      return chip;
    }));
  }

  function renderProducts() {
    const query = $("#search").value.trim().toLowerCase();
    const matches = PRODUCTS.filter((p) =>
      (category === "All" || p.category === category) && p.name.toLowerCase().includes(query));
    const cards = matches.map(card);
    $("#products").replaceChildren(...(cards.length ? cards :
      [el("li", { className: "muted", textContent: "No jersey found. Try another team name." })]));
  }

  function show(...children) {
    body.replaceChildren(el("div", { className: "stack" }, ...children));
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }

  function showProduct(product) {
    let size = null;
    const canPrint = product.printable !== false;
    const printName = el("input", { name: "printName", maxLength: 12, placeholder: "e.g. SULTAN", autocomplete: "off" });
    const printNumber = el("input", { name: "printNumber", maxLength: 2, placeholder: "e.g. 10", inputMode: "numeric", autocomplete: "off" });
    const price = el("p", { className: "price big", textContent: Cart.money(product.price) });
    const preview = el("p", { className: "print-preview", hidden: true });
    const print = () => ({ name: Cart.printName(printName.value), number: Cart.printNumber(printNumber.value) });
    printName.oninput = printNumber.oninput = () => {
      const p = print();
      price.textContent = Cart.money(Cart.unitPrice({ id: product.id, ...p }, PRODUCTS, CONFIG.printFee));
      preview.hidden = !(p.name || p.number);
      preview.replaceChildren(el("span", { textContent: p.name }), el("b", { textContent: p.number }));
    };
    const addButton = button("Select a size", () => {
      save(Cart.add(items, product.id, size, canPrint ? print() : {}));
      sheet.close();
      toast(`${product.name} added to cart`);
    }, "btn primary block");
    addButton.disabled = true;
    const sizes = product.sizes.map((s) => {
      const chip = button(s, () => {
        size = s;
        sizes.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        addButton.disabled = false;
        addButton.textContent = "Add to cart";
      });
      chip.setAttribute("aria-pressed", "false");
      return chip;
    });
    show(photo(product),
      el("h2", { textContent: product.name }),
      price,
      el("div", { className: "chips" }, ...sizes),
      canPrint && el("fieldset", {},
        el("legend", { textContent: `Add name and number (optional, +${Cart.money(CONFIG.printFee)})` }),
        field("Name", printName), field("Number", printNumber), preview),
      addButton);
  }

  function showCart() {
    if (!items.length) {
      show(el("h2", { textContent: "Your cart" }),
        el("p", { className: "muted", textContent: "Your cart is empty. Pick a jersey to get started." }));
      return;
    }
    const lines = items.map((item) => {
      const p = productById(item.id);
      const step = (n) => () => { save(Cart.change(items, Cart.key(item), n)); showCart(); };
      const minus = button("−", step(-1));
      const plus = button("+", step(1));
      minus.ariaLabel = `Remove one ${p.name}`;
      plus.ariaLabel = `Add one ${p.name}`;
      return el("div", { className: "line" },
        el("img", { src: p.image, alt: "" }),
        el("div", {},
          el("p", { textContent: p.name }),
          el("p", { className: "muted", textContent: `Size ${item.size}${Cart.printLabel(item)} · ${Cart.money(Cart.unitPrice(item, PRODUCTS, CONFIG.printFee) * item.qty)}` })),
        el("div", { className: "qty" }, minus, el("b", { textContent: item.qty }), plus));
    });
    show(el("h2", { textContent: "Your cart" }), ...lines,
      row("Subtotal", subtotal()),
      button("Checkout", showCheckout, "btn primary block"));
  }

  const row = (label, amount) => el("p", { className: "summary" },
    el("span", { textContent: label }), el("b", { className: "price", textContent: Cart.money(amount) }));

  function field(label, control) {
    return el("label", {}, label, control);
  }

  function showCheckout() {
    const payOnline = CONFIG.paystackPublicKey.startsWith("pk_");
    const name = el("input", { name: "name", autocomplete: "name" });
    const phone = el("input", { name: "phone", type: "tel", autocomplete: "tel" });
    const email = el("input", { name: "email", type: "email", autocomplete: "email" });
    const address = el("textarea", { name: "address", rows: 2, autocomplete: "street-address" });
    const area = el("select", { name: "area" },
      el("option", { value: "", textContent: "Choose your area" }),
      ...CONFIG.deliveryAreas.map((a) => el("option", { value: a.name, textContent: `${a.name} (${Cart.money(a.fee)})` })));
    const totals = el("div");
    const error = el("p", { className: "error" });
    error.setAttribute("role", "alert");

    const selectedArea = () => CONFIG.deliveryAreas.find((a) => a.name === area.value);
    const updateTotals = () => {
      const fee = selectedArea()?.fee ?? 0;
      totals.replaceChildren(row("Delivery", fee), row("Total", subtotal() + fee));
    };
    area.onchange = updateTotals;
    updateTotals();

    // Returns the order details, or null after showing what needs fixing.
    function read(needsEmail) {
      const customer = { name: name.value.trim(), phone: phone.value.trim(), address: address.value.trim(), email: email.value.trim() };
      let problem = "";
      if (!customer.name) problem = "Enter your name.";
      else if (!Cart.validPhone(customer.phone)) problem = "Enter a valid Nigerian phone number, like 0801 234 5678.";
      else if (!selectedArea()) problem = "Choose your delivery area.";
      else if (!customer.address) problem = "Enter your delivery address.";
      else if (needsEmail && !(customer.email && email.checkValidity())) problem = "Enter a valid email for your payment receipt.";
      error.textContent = problem;
      return problem ? null : { customer, area: selectedArea() };
    }

    const whatsapp = button("Order on WhatsApp", () => {
      const order = read(false);
      if (order) showMessage(order);
    }, "btn primary block");

    const pay = button(payOnline ? "Pay online" : "Online payment coming soon", async () => {
      const order = read(true);
      if (!order) return;
      pay.disabled = true;
      try {
        await loadPaystack();
        sheet.close(); // so the payment window is not hidden behind this one
        new window.PaystackPop().newTransaction({
          key: CONFIG.paystackPublicKey,
          email: order.customer.email,
          amount: (subtotal() + order.area.fee) * 100, // kobo
          onSuccess: (transaction) => showMessage({ ...order, reference: transaction.reference }),
          onCancel: showCheckout,
          onError: showCheckout,
        });
      } catch {
        pay.disabled = false;
        error.textContent = "Payment could not load. Check your internet or order on WhatsApp.";
      }
    }, "btn block");
    pay.disabled = !payOnline;

    show(el("h2", { textContent: "Delivery details" }),
      field("Full name", name), field("Phone number", phone),
      payOnline && field("Email", email),
      field("Delivery area", area), field("Address", address),
      totals, error, whatsapp, pay);
  }

  function showMessage(order) {
    const message = Cart.orderMessage({ ...order, items, products: PRODUCTS, storeName: CONFIG.storeName, printFee: CONFIG.printFee });
    const link = el("a", {
      className: "btn primary block", textContent: "Send on WhatsApp", target: "_blank", rel: "noopener",
      href: `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`,
    });
    show(el("h2", { textContent: order.reference ? "Payment submitted" : "Check your order" }),
      el("p", { className: "muted", textContent: "Your order reaches us only after you press send in WhatsApp." }),
      el("pre", { textContent: message }),
      link,
      button("I have sent it, clear my cart", () => { save([]); sheet.close(); }, "btn block"));
  }

  function loadPaystack() {
    if (window.PaystackPop) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = el("script", { src: "https://js.paystack.co/v2/inline.js", onload: resolve });
      script.onerror = () => { script.remove(); reject(new Error("Paystack failed to load")); };
      document.head.append(script);
    });
  }

  $("#areas").textContent = CONFIG.deliveryAreas.map((a) => a.name).join(", ");
  Object.assign($("#phone-link"), { textContent: CONFIG.phoneDisplay, href: `tel:+${CONFIG.whatsappNumber}` });
  $("#search").addEventListener("input", renderProducts);
  document.querySelectorAll(".open-cart").forEach((b) => b.addEventListener("click", () => { $("#toast").hidden = true; showCart(); }));
  $("#sheet-close").addEventListener("click", () => sheet.close());
  save(items);
  renderHome();
  renderFilters();
  renderProducts();

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
