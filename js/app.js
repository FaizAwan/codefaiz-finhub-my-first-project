import { products } from "./products.js";
import { init3DHero } from "./hero3d.js";

const state = {
  category: "all",
  search: "",
  cart: loadCart()
};

const els = {
  grid: document.getElementById("productGrid"),
  empty: document.getElementById("emptyMsg"),
  search: document.getElementById("searchInput"),
  filter: document.getElementById("categoryFilter"),
  cartBtn: document.getElementById("cartBtn"),
  cartCount: document.getElementById("cartCount"),
  drawer: document.getElementById("cartDrawer"),
  closeCart: document.getElementById("closeCart"),
  overlay: document.getElementById("overlay"),
  cartItems: document.getElementById("cartItems"),
  cartTotal: document.getElementById("cartTotal"),
  checkout: document.getElementById("checkoutBtn"),
  toast: document.getElementById("toast"),
  year: document.getElementById("year")
};

function formatPrice(n) {
  return "Rs " + n.toLocaleString("en-PK");
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("cc_cart")) || [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("cc_cart", JSON.stringify(state.cart));
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.remove("show"), 1800);
}

function fillCategories() {
  const cats = [...new Set(products.map(p => p.category))];
  cats.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    els.filter.appendChild(opt);
  });
}

function renderProducts() {
  const q = state.search.trim().toLowerCase();
  const list = products.filter(p => {
    const catOk = state.category === "all" || p.category === state.category;
    const text = (p.name + " " + p.desc).toLowerCase();
    return catOk && text.includes(q);
  });

  els.grid.innerHTML = "";
  els.empty.hidden = list.length > 0;

  list.forEach(p => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.remove(); this.parentElement.textContent='${p.icon}';" />
      </div>
      <div class="product-body">
        <span class="product-cat">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-foot">
          <span class="price">${formatPrice(p.price)}</span>
          <button class="add-btn" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>`;
    els.grid.appendChild(card);
  });
}

function addToCart(id) {
  const item = state.cart.find(i => i.id === id);
  if (item) {
    item.qty += 1;
  } else {
    state.cart.push({ id, qty: 1 });
  }
  saveCart();
  renderCart();
  showToast("Cart mein add ho gaya");
}

function changeQty(id, delta) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter(i => i.id !== id);
  }
  saveCart();
  renderCart();
}

function removeItem(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  els.cartItems.innerHTML = "";
  let total = 0;
  let count = 0;

  if (state.cart.length === 0) {
    els.cartItems.innerHTML = `<p class="empty-cart">Aapka cart khali hai.</p>`;
  }

  state.cart.forEach(entry => {
    const p = products.find(x => x.id === entry.id);
    if (!p) return;
    total += p.price * entry.qty;
    count += entry.qty;

    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-item-info">
        <strong>${p.name}</strong><br>
        <small>${formatPrice(p.price)}</small>
      </div>
      <div class="qty">
        <button data-act="dec" data-id="${p.id}" aria-label="Kam karein">-</button>
        <span>${entry.qty}</span>
        <button data-act="inc" data-id="${p.id}" aria-label="Barhayein">+</button>
      </div>
      <button class="remove-btn" data-act="del" data-id="${p.id}">Hatayein</button>`;
    els.cartItems.appendChild(row);
  });

  els.cartTotal.textContent = formatPrice(total);
  els.cartCount.textContent = count;
}

function openCart() {
  els.drawer.classList.add("open");
  els.drawer.setAttribute("aria-hidden", "false");
  els.overlay.hidden = false;
}

function closeCart() {
  els.drawer.classList.remove("open");
  els.drawer.setAttribute("aria-hidden", "true");
  els.overlay.hidden = true;
}

function checkout() {
  if (state.cart.length === 0) {
    showToast("Pehle cart mein product add karein");
    return;
  }
  state.cart = [];
  saveCart();
  renderCart();
  closeCart();
  showToast("Shukriya! Aapka order receive ho gaya.");
}

// Events
els.grid.addEventListener("click", e => {
  const btn = e.target.closest(".add-btn");
  if (btn) addToCart(Number(btn.dataset.id));
});

els.search.addEventListener("input", e => {
  state.search = e.target.value;
  renderProducts();
});

els.filter.addEventListener("change", e => {
  state.category = e.target.value;
  renderProducts();
});

els.cartBtn.addEventListener("click", openCart);
els.closeCart.addEventListener("click", closeCart);
els.overlay.addEventListener("click", closeCart);
els.checkout.addEventListener("click", checkout);

els.cartItems.addEventListener("click", e => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const act = btn.dataset.act;
  if (act === "inc") changeQty(id, 1);
  if (act === "dec") changeQty(id, -1);
  if (act === "del") removeItem(id);
});

// Init
els.year.textContent = new Date().getFullYear();
fillCategories();
renderProducts();
renderCart();
init3DHero(document.getElementById("hero3d"));