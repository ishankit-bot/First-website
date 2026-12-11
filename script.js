const CATEGORY_LABELS = {
  cakes: "Cake",
  pastries: "Pastry",
  breads: "Bread",
  drinks: "Drink"
};

const MENU_ITEMS = [
  {
    id: "belgian-truffle",
    name: "Belgian Chocolate Truffle",
    category: "cakes",
    price: 1150,
    unit: "per 1 lb",
    eggless: true,
    popular: true,
    desc: "Moist dark cocoa sponge layered with silky 54% Belgian chocolate ganache."
  },
  {
    id: "black-forest",
    name: "Classic Black Forest",
    category: "cakes",
    price: 950,
    unit: "per 1 lb",
    eggless: true,
    popular: true,
    desc: "Whipped dairy cream, tart dark cherries, and hand-shaved chocolate curls."
  },
  {
    id: "red-velvet",
    name: "Red Velvet Cream Cheese",
    category: "cakes",
    price: 1200,
    unit: "per 1 lb",
    eggless: true,
    popular: false,
    desc: "Velvety cocoa-buttermilk crumb finished with tangy mascarpone cream cheese frosting."
  },
  {
    id: "rasmalai-tres-leches",
    name: "Rasmalai Tres Leches",
    category: "cakes",
    price: 1250,
    unit: "per 1 lb",
    eggless: true,
    popular: true,
    desc: "Cardamom-saffron milk-soaked sponge topped with roasted pistachios and rose petals."
  },
  {
    id: "butterscotch-praline",
    name: "Butterscotch Crunch",
    category: "cakes",
    price: 980,
    unit: "per 1 lb",
    eggless: true,
    popular: false,
    desc: "Caramelized almond praline folded into light vanilla sponge and butterscotch cream."
  },
  {
    id: "butter-croissant",
    name: "Flaky Butter Croissant",
    category: "pastries",
    price: 180,
    unit: "per piece",
    eggless: true,
    popular: true,
    desc: "27-layer laminated French-style pastry baked golden every morning at 7 AM."
  },
  {
    id: "fruit-tart",
    name: "Fresh Seasonal Fruit Tart",
    category: "pastries",
    price: 240,
    unit: "per piece",
    eggless: true,
    popular: false,
    desc: "Crisp almond shortcrust filled with vanilla bean custard and fresh berries."
  },
  {
    id: "chocolate-eclair",
    name: "Dark Chocolate Éclair",
    category: "pastries",
    price: 220,
    unit: "per piece",
    eggless: false,
    popular: false,
    desc: "Choux pastry piped with chocolate crème pâtissière and glossy dark glaze."
  },
  {
    id: "cinnamon-brioche",
    name: "Warm Cinnamon Brioche Roll",
    category: "pastries",
    price: 195,
    unit: "per piece",
    eggless: true,
    popular: true,
    desc: "Soft brown-butter dough swirled with Ceylon cinnamon and vanilla glaze."
  },
  {
    id: "sourdough-loaf",
    name: "Country Sourdough Loaf",
    category: "breads",
    price: 380,
    unit: "700g loaf",
    eggless: true,
    popular: false,
    desc: "24-hour naturally fermented loaf with a blistered crust and tender crumb."
  },
  {
    id: "garlic-focaccia",
    name: "Rosemary Garlic Focaccia",
    category: "breads",
    price: 320,
    unit: "slab",
    eggless: true,
    popular: false,
    desc: "Olive-oil rich Italian flatbread topped with roasted garlic and sea salt."
  },
  {
    id: "himalayan-latte",
    name: "Himalayan Arabica Latte",
    category: "drinks",
    price: 230,
    unit: "hot / iced",
    eggless: true,
    popular: true,
    desc: "Single-origin Nepali Arabica espresso pulled over velvety steamed milk."
  }
];

const formatNPR = (amount) => `Rs. ${amount.toLocaleString("en-IN")}`;

// State
let activeCategory = "all";
let egglessOnly = false;
let fulfillmentMode = "pickup"; // "pickup" | "delivery"
const cart = new Map(); // id -> { item, qty }

// Elements
const menuGrid = document.getElementById("menu-grid");
const filterTabs = document.querySelectorAll(".filter-tab");
const egglessCheckbox = document.getElementById("eggless-filter");

const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const openCartBtn = document.getElementById("open-cart-btn");
const closeCartBtn = document.getElementById("close-cart-btn");
const cartItemsContainer = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartTotalEl = document.getElementById("cart-total");
const deliveryFeeRow = document.getElementById("delivery-fee-row");
const fulfillmentBtns = document.querySelectorAll(".fulfillment-btn");
const checkoutBtn = document.getElementById("checkout-btn");

const orderModal = document.getElementById("order-modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const closeModalBtn = document.getElementById("close-modal-btn");
const toastEl = document.getElementById("toast");

// Custom Cake Calculator Elements
const cakeForm = document.getElementById("custom-cake-form");
const cakeWeightSelect = document.getElementById("cake-weight");
const cakeFlavorSelect = document.getElementById("cake-flavor");
const cakeEstimateEl = document.getElementById("cake-estimate");
const cakeDateInput = document.getElementById("cake-date");

// Mobile Nav
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileNav = document.getElementById("mobile-nav");

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

function renderMenu() {
  const filtered = MENU_ITEMS.filter((item) => {
    const matchCategory = activeCategory === "all" || item.category === activeCategory;
    const matchEggless = !egglessOnly || item.eggless;
    return matchCategory && matchEggless;
  });

  if (filtered.length === 0) {
    menuGrid.innerHTML = `<p style="grid-column: 1 / -1; color: var(--text-muted);">No items match that filter right now.</p>`;
    return;
  }

  menuGrid.innerHTML = filtered
    .map(
      (item) => `
      <article class="menu-card">
        <div>
          <div class="menu-card-top">
            <span class="menu-category-tag">${CATEGORY_LABELS[item.category]}</span>
            <div class="menu-badges">
              ${item.popular ? '<span class="badge badge-popular">Popular</span>' : ""}
              ${item.eggless ? '<span class="badge badge-eggless">Eggless</span>' : ""}
            </div>
          </div>
          <h3>${item.name}</h3>
          <p class="menu-desc">${item.desc}</p>
        </div>

        <div class="menu-card-footer">
          <div class="price-block">
            <strong>${formatNPR(item.price)}</strong>
            <small>${item.unit}</small>
          </div>
          <button type="button" class="add-btn" data-add-id="${item.id}">
            + Add to Bag
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

function renderCart() {
  let totalCount = 0;
  let subtotal = 0;

  cart.forEach(({ item, qty }) => {
    totalCount += qty;
    subtotal += item.price * qty;
  });

  cartCountEl.textContent = String(totalCount);

  if (cart.size === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <p><strong>Your order bag is empty.</strong></p>
        <p>Add cakes, pastries, or coffee from our daily menu to place a pickup or Chitwan delivery request.</p>
      </div>
    `;
    checkoutBtn.disabled = true;
    checkoutBtn.style.opacity = "0.55";
  } else {
    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = "1";
    cartItemsContainer.innerHTML = Array.from(cart.values())
      .map(
        ({ item, qty }) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <strong>${item.name}</strong>
            <span>${formatNPR(item.price)} × ${qty} = ${formatNPR(item.price * qty)}</span>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span>${qty}</span>
            <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  const deliveryFee = fulfillmentMode === "delivery" && subtotal > 0 ? 100 : 0;
  deliveryFeeRow.hidden = !(fulfillmentMode === "delivery" && subtotal > 0);
  cartSubtotalEl.textContent = formatNPR(subtotal);
  cartTotalEl.textContent = formatNPR(subtotal + deliveryFee);
}

function openCart() {
  cartBackdrop.hidden = false;
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBackdrop.hidden = true;
}

function openModal(title, body) {
  modalTitle.textContent = title;
  modalBody.textContent = body;
  orderModal.hidden = false;
}

function closeModal() {
  orderModal.hidden = true;
}

function updateCakeEstimate() {
  const basePrice = Number(
    cakeFlavorSelect.options[cakeFlavorSelect.selectedIndex].dataset.base
  );
  const multiplier = Number(
    cakeWeightSelect.options[cakeWeightSelect.selectedIndex].dataset.multiplier
  );
  const estimate = Math.round((basePrice * multiplier) / 5) * 5;
  cakeEstimateEl.textContent = formatNPR(estimate);
}

// Event Listeners
filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    filterTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    activeCategory = tab.dataset.category;
    renderMenu();
  });
});

egglessCheckbox.addEventListener("change", (e) => {
  egglessOnly = e.target.checked;
  renderMenu();
});

menuGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add-id]");
  if (!btn) return;
  const id = btn.dataset.addId;
  const item = MENU_ITEMS.find((m) => m.id === id);
  if (!item) return;

  const existing = cart.get(id);
  cart.set(id, { item, qty: existing ? existing.qty + 1 : 1 });
  renderCart();
  showToast(`Added ${item.name} to your bag`);
});

cartItemsContainer.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-qty-id]");
  if (!btn) return;
  const id = btn.dataset.qtyId;
  const delta = Number(btn.dataset.delta);
  const entry = cart.get(id);
  if (!entry) return;

  const nextQty = entry.qty + delta;
  if (nextQty <= 0) {
    cart.delete(id);
  } else {
    cart.set(id, { item: entry.item, qty: nextQty });
  }
  renderCart();
});

fulfillmentBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    fulfillmentBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    fulfillmentMode = btn.dataset.mode;
    renderCart();
  });
});

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

checkoutBtn.addEventListener("click", () => {
  if (cart.size === 0) return;
  const modeLabel =
    fulfillmentMode === "pickup"
      ? "Store Pickup at CakeBazar, Bharatpur-10"
      : "Chitwan Local Delivery";
  const totalText = cartTotalEl.textContent;
  closeCart();
  cart.clear();
  renderCart();
  openModal(
    "Order Request Received!",
    `Thank you for ordering with CakeBazar! Your ${modeLabel} request (${totalText}) has been logged. Call +977 56-520000 if you need express dispatch in Bharatpur-10.`
  );
});

closeModalBtn.addEventListener("click", closeModal);
orderModal.addEventListener("click", (e) => {
  if (e.target === orderModal) closeModal();
});

cakeFlavorSelect.addEventListener("change", updateCakeEstimate);
cakeWeightSelect.addEventListener("change", updateCakeEstimate);

cakeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const occasion = document.getElementById("cake-occasion").value;
  const weight = cakeWeightSelect.value;
  const flavor = cakeFlavorSelect.value;
  const diet = document.getElementById("cake-diet").value;
  const date = cakeDateInput.value;
  const phone = document.getElementById("customer-phone").value.trim();
  const estimate = cakeEstimateEl.textContent;

  openModal(
    "Custom Cake Request Sent!",
    `We received your ${weight} lb ${diet.toLowerCase()} ${flavor} cake request for ${occasion} on ${date} (Est. ${estimate}). Our Bharatpur-10 pastry team will call ${phone} shortly to confirm.`
  );
  cakeForm.reset();
  cakeWeightSelect.value = "2";
  updateCakeEstimate();
});

mobileMenuBtn.addEventListener("click", () => {
  const isHidden = mobileNav.hidden;
  mobileNav.hidden = !isHidden;
  mobileMenuBtn.setAttribute("aria-expanded", String(isHidden));
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.hidden = true;
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  });
});

// Initialize defaults
document.getElementById("year").textContent = String(new Date().getFullYear());
if (cakeDateInput) {
  const today = new Date().toISOString().split("T")[0];
  cakeDateInput.min = today;
  cakeDateInput.value = today;
}
renderMenu();
renderCart();
updateCakeEstimate();
