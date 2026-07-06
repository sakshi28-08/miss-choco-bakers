# 🍫 Miss Choco Bakers

A full ordering website for **Miss Choco Bakers**, a bakery in Rajajipuram, Lucknow — built with a coded frontend and a no-code backend + database, so the bakery owner can manage menu, orders, and bookings herself without touching any code after handover.

**🔗 Live site:** [misschocobakers8b2f09.netlify.app](https://misschocobakers8b2f09.netlify.app/)

---

## Features

- 🧁 **Full menu** with category filters (Cakes, Pastries, Cupcakes, Cookies, Breads)
- 🛒 **Cart & checkout** with online payment
- 🎂 **Custom cake order-booking system** — choose size, flavour, a message, and a delivery/pickup date + time slot, with a live advance-payment calculation and slot-capacity checks to prevent double-booking
- 💳 **Secure payments** via Razorpay (UPI, cards, netbanking)
- 📋 **Contact/enquiry form**
- 📜 **Terms of Service, Refund & Cancellation Policy, Privacy Policy** pages
- 🗄️ **No-code backend & database** — the owner manages products, orders, and bookings entirely from the Supabase dashboard (like editing a spreadsheet), no redeploys needed for day-to-day changes

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend & database | [Supabase](https://supabase.com) (Postgres + auto-generated REST API + Storage for images) |
| Payments | [Razorpay](https://razorpay.com) Checkout |
| Hosting | [Netlify](https://netlify.com) |

No frontend framework or build step — it's plain static files, so it deploys anywhere that serves HTML (Netlify, Vercel, GitHub Pages, etc.) with zero configuration.

## Project structure
