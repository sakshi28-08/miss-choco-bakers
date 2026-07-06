/* ============================================================
   Custom cake order-booking flow (order.html)
   ============================================================ */
const SIZE_MULTIPLIER = { "0.5": 0.6, "1": 1, "1.5": 1.5, "2": 2 };
const SLOTS = ["10 AM – 1 PM", "1 PM – 4 PM", "4 PM – 7 PM", "7 PM – 10 PM"];

async function initOrderForm() {
  const cakeSelect = document.getElementById("cakeType");
  const products = await fetchProducts();
  const cakes = products.filter(p => p.category === "Cakes");

  cakeSelect.innerHTML = cakes
    .map(c => `<option value="${c.id}" data-price="${c.price}">${c.name} — ₹${c.price}/kg</option>`)
    .join("");

  const slotSelect = document.getElementById("deliverySlot");
  slotSelect.innerHTML = SLOTS.map(s => `<option value="${s}">${s}</option>`).join("");

  const dateInput = document.getElementById("deliveryDate");
  const today = new Date();
  const minDate = new Date(today.getTime() + 24 * 60 * 60 * 1000); // at least 1 day notice
  dateInput.min = minDate.toISOString().split("T")[0];

  function currentTotal() {
    const priceKg = Number(cakeSelect.selectedOptions[0]?.dataset.price || 0);
    const mult = SIZE_MULTIPLIER[document.querySelector('input[name="size"]:checked')?.value || "1"];
    return Math.round(priceKg * mult);
  }

  function updateSummary() {
    const total = currentTotal();
    const advance = Math.round(total * (window.MCB_CONFIG.ADVANCE_PERCENT / 100));
    document.getElementById("sumTotal").textContent = "₹" + total;
    document.getElementById("sumAdvance").textContent = "₹" + advance;
    document.getElementById("sumBalance").textContent = "₹" + (total - advance);
  }

  document.querySelectorAll('input[name="size"]').forEach(r => r.addEventListener("change", updateSummary));
  cakeSelect.addEventListener("change", updateSummary);
  updateSummary();

  const form = document.getElementById("orderForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Checking availability…";

    const date = dateInput.value;
    const slot = slotSelect.value;

    const taken = await isSlotTaken(date, slot);
    if (taken) {
      showToast("That slot is fully booked — please pick another time.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Continue to advance payment";
      return;
    }

    const total = currentTotal();
    const advance = Math.round(total * (window.MCB_CONFIG.ADVANCE_PERCENT / 100));
    const cakeName = cakeSelect.selectedOptions[0].textContent;

    const booking = {
      cake_name: cakeName,
      size_kg: document.querySelector('input[name="size"]:checked').value,
      flavor_note: document.getElementById("flavorNote").value,
      cake_message: document.getElementById("cakeMessage").value,
      fulfillment: document.querySelector('input[name="fulfillment"]:checked').value,
      delivery_date: date,
      delivery_slot: slot,
      customer_name: document.getElementById("custName").value,
      customer_phone: document.getElementById("custPhone").value,
      customer_address: document.getElementById("custAddress").value,
      total_amount: total,
      advance_amount: advance,
      status: "pending_payment"
    };

    submitBtn.textContent = "Opening payment…";

    try {
      const saved = await createBooking(booking);
      openRazorpay({
        amountRupees: advance,
        name: "Miss Choco Bakers",
        description: `Advance for ${cakeName} — booking ${saved.id}`,
        prefill: { name: booking.customer_name, contact: booking.customer_phone },
        onSuccess: async (resp) => {
          await markBookingPaid(saved.id, resp.razorpay_payment_id);
          document.getElementById("orderFormWrap").style.display = "none";
          const conf = document.getElementById("bookingConfirm");
          conf.style.display = "block";
          document.getElementById("confId").textContent = saved.id;
          document.getElementById("confDate").textContent = `${date}, ${slot}`;
          document.getElementById("confBalance").textContent = "₹" + (total - advance);
        }
      });
    } catch (err) {
      console.error(err);
      showToast("Something went wrong saving your booking. Please try again.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Continue to advance payment";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("orderForm")) initOrderForm();
});
