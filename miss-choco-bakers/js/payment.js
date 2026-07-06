/* ============================================================
   Razorpay checkout — the "no-code payment gateway".
   Razorpay's Checkout.js handles the entire payment UI (cards,
   UPI, netbanking, wallets); you never build or host a payment
   form. Amounts are paise (₹1 = 100).

   NOTE ON SECURITY: this calls Checkout directly with a client-
   side amount, which needs no server at all — good for an MVP.
   For a production launch, generate the Razorpay order_id from
   a small Supabase Edge Function instead, so the amount can't
   be tampered with in the browser. SETUP.md explains both.
   ============================================================ */
function openRazorpay({ amountRupees, name, description, prefill = {}, onSuccess }) {
  if (!window.MCB_CONFIG.RAZORPAY_KEY_ID || window.MCB_CONFIG.RAZORPAY_KEY_ID.startsWith("YOUR_")) {
    // No real key yet — simulate a successful payment so the flow can still be tested end to end.
    console.warn("[DEMO MODE] No Razorpay key set — simulating a successful payment.");
    setTimeout(() => onSuccess({ razorpay_payment_id: "demo_pay_" + Date.now() }), 700);
    return;
  }

  const options = {
    key: window.MCB_CONFIG.RAZORPAY_KEY_ID,
    amount: Math.round(amountRupees * 100),
    currency: "INR",
    name: "Miss Choco Bakers",
    description,
    prefill,
    theme: { color: "#c4586b" },
    handler: function (response) {
      onSuccess(response);
    },
    modal: {
      ondismiss: function () {
        showToast("Payment cancelled");
      }
    }
  };

  const rzp = new Razorpay(options);
  rzp.on("payment.failed", function (resp) {
    showToast("Payment failed — please try again");
    console.error(resp.error);
  });
  rzp.open();
}
