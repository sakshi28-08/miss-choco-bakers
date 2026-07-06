/* ============================================================
   Cart — held in localStorage on the visitor's own browser.
   This is a shopping cart, not the database: nothing here is
   "the backend". It just tracks what's in the basket until
   checkout, when it's written into Supabase as a real order.
   ============================================================ */
const CART_KEY = "mcb_cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(c => c.id === item.id);
  if (existing) existing.qty += item.qty;
  else cart.push(item);
  saveCart(cart);
}

function updateQty(id, delta) {
  const cart = getCart();
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  const next = item.qty <= 0 ? cart.filter(c => c.id !== id) : cart;
  saveCart(next);
  return next;
}

function removeFromCart(id) {
  saveCart(getCart().filter(c => c.id !== id));
}

function clearCart() {
  saveCart([]);
}

function cartTotal(cart) {
  return cart.reduce((sum, c) => sum + c.price * c.qty, 0);
}

function cartCount(cart) {
  return cart.reduce((sum, c) => sum + c.qty, 0);
}

function updateCartCount() {
  const el = document.getElementById("cartCount");
  if (!el) return;
  const n = cartCount(getCart());
  el.textContent = n;
  el.style.display = n > 0 ? "flex" : "none";
}

/* ---------- Toast ---------- */
let toastTimer = null;
function showToast(msg) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ---------- Mobile nav ---------- */
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }
});
