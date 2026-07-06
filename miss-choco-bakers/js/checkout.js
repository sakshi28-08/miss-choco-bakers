/* ============================================================
   Cart rendering + checkout (cart.html)
   ============================================================ */
function renderCartPage() {
  const cart = getCart();
  const listEl = document.getElementById("cartList");
  const emptyEl = document.getElementById("cartEmpty");
  const summaryEl = document.getElementById("cartSummaryWrap");

  if (!cart.length) {
    listEl.innerHTML = "";
    emptyEl.style.display = "block";
    summaryEl.style.display = "none";
    return;
  }
  emptyEl.style.display = "none";
  summaryEl.style.display = "block";

  listEl.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-meta">₹${item.price} / ${item.unit}</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" data-action="dec">−</button>
        <span>${item.qty}</span>
        <button class="qty-btn" data-action="inc">+</button>
        <a class="remove-link" data-action="remove">Remove</a>
      </div>
      <div class="price">₹${item.price * item.qty}</div>
    </div>
  `).join("");

  document.getElementById("cartTotal").textContent = "₹" + cartTotal(cart);

  listEl.querySelectorAll(".cart-item").forEach(row => {
    const id = row.dataset.id;
    row.querySelector('[data-action="inc"]').addEventListener("click", () => { updateQty(id, 1); renderCartPage(); });
    row.querySelector('[data-action="dec"]').addEventListener("click", () => { updateQty(id, -1); renderCartPage(); });
    row.querySelector('[data-action="remove"]').addEventListener("click", () => { removeFromCart(id); renderCartPage(); });
  });
}

function initCheckoutForm() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cart = getCart();
    if (!cart.length) { showToast("Your cart is empty"); return; }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Opening payment…";

    const total = cartTotal(cart);
    const order = {
      items: cart,
      total_amount: total,
      fulfillment: document.querySelector('input[name="co_fulfillment"]:checked').value,
      customer_name: document.getElementById("coName").value,
      customer_phone: document.getElementById("coPhone").value,
      customer_address: document.getElementById("coAddress").value,
      status: "pending_payment"
    };

    try {
      const saved = await createCartOrder(order);
      openRazorpay({
        amountRupees: total,
        name: "Miss Choco Bakers",
        description: `Order ${saved.id} — ${cart.length} item(s)`,
        prefill: { name: order.customer_name, contact: order.customer_phone },
        onSuccess: async (resp) => {
          await markOrderPaid(saved.id, resp.razorpay_payment_id);
          clearCart();
          document.getElementById("checkoutWrap").style.display = "none";
          const conf = document.getElementById("orderConfirm");
          conf.style.display = "block";
          document.getElementById("confOrderId").textContent = saved.id;
        }
      });
    } catch (err) {
      console.error(err);
      showToast("Something went wrong placing your order. Please try again.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Pay & place order";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("cartList")) renderCartPage();
  initCheckoutForm();
});
