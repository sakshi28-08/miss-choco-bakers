# Miss Choco Bakers — Setup Guide

This is a full bakery website: home page, menu, cart + checkout, a custom
cake **order-booking system** (date/time slot + advance payment), and a
contact page. It works two ways:

- **Right now, out of the box** — open `index.html` in a browser and click
  around. It runs in "demo mode" using sample data and simulated payments,
  no accounts needed. Good for previewing before you go live.
- **Live with real orders & payments** — takes about 15 minutes, no coding,
  following the steps below.

The **frontend** is plain HTML/CSS/JS (this is the part you asked to be
real code). The **backend and database are Supabase** (no code — you
click buttons in a dashboard). **Payments are Razorpay** (no code — a
dashboard + one script tag, already included).

---

## 1. Create your database (Supabase) — no code

1. Go to [supabase.com](https://supabase.com) → **Start your project** → sign up free.
2. Click **New project**. Pick any name (e.g. `miss-choco-bakers`), set a
   database password (save it somewhere), choose the region closest to
   India (e.g. Singapore), and click **Create new project**. Wait ~2 minutes.
3. In the left sidebar, click **SQL Editor** → **New query**.
4. Open `sql/schema.sql` from this project, copy all of it, paste it into
   the editor, and click **Run**. This creates all four tables (`products`,
   `orders`, `bookings`, `enquiries`) with your starter menu already loaded.
5. Go to **Table Editor** in the sidebar — you'll see your tables. From now
   on, **this is your admin panel**: edit prices, add new cakes, mark an
   order as fulfilled, all by clicking cells. No code, ever again.
6. Go to **Project Settings → API**. Copy:
   - **Project URL**
   - **anon public** key

## 2. Connect the website to your database

Open `js/config.js` in any text editor and fill in:

```js
window.MCB_CONFIG = {
  SUPABASE_URL: "https://xxxxxxxx.supabase.co",   // paste your Project URL
  SUPABASE_ANON_KEY: "eyJhbGciOi...",             // paste your anon public key
  RAZORPAY_KEY_ID: "rzp_test_xxxxxxxxxxxx",       // see step 3
  ADVANCE_PERCENT: 50,
  DEMO_MODE: false                                 // flip this to false
};
```

Save the file. That's the only file you ever need to edit for configuration.

## 3. Accept real payments (Razorpay) — no code

1. Go to [razorpay.com](https://razorpay.com) → **Sign up** (Indian business,
   so KYC — PAN, bank account — is required before you can accept live
   payments; test mode works immediately without KYC).
2. In the Dashboard, toggle to **Test Mode** first. Go to
   **Settings → API Keys → Generate Test Key**. Copy the **Key Id**
   (starts with `rzp_test_...`) into `js/config.js` as shown above.
3. Test a full order end-to-end using Razorpay's test card
   `4111 1111 1111 1111`, any future expiry, any CVV.
4. When you're ready to go live: complete KYC in the Razorpay dashboard,
   switch to **Live Mode**, generate a **Live Key Id** (`rzp_live_...`),
   and swap it into `js/config.js`.

**Security note (read once):** the checkout in this project sends the
payment amount from the browser, which needs no server and is fine for
getting started. Because the amount can technically be edited by someone
in their own browser console before paying, once you're doing meaningful
volume, add one extra safeguard: a Supabase **Edge Function** (a tiny
no-server-to-manage snippet Supabase hosts for you) that creates the
Razorpay order server-side. This is optional for launch and easy to add
later — happy to help set it up when you're ready.

## 4. Put it online — no code

Any static-site host works. Easiest options:

- **Netlify Drop**: go to [app.netlify.com/drop](https://app.netlify.com/drop)
  and drag the whole project folder onto the page. It's live in seconds
  with a free `.netlify.app` address; add your own domain later in settings.
- **Vercel**: similar drag-and-drop flow at vercel.com.
- **GitHub Pages**: if you're comfortable uploading files to GitHub, Pages
  hosts static sites free too.

## 5. Day-to-day running (all no-code, in Supabase Table Editor)

- **Update the menu**: edit rows in the `products` table — change `price`,
  toggle `is_active` to hide something temporarily, or add a new row for a
  new item. It appears on the site instantly.
- **See orders**: the `orders` table (cart checkouts) and `bookings` table
  (custom cakes) fill up as customers pay. `status` moves to `paid` /
  `confirmed` automatically once Razorpay confirms payment.
- **See enquiries**: the `enquiries` table holds contact-form messages.
- **Slot capacity**: `js/supabaseClient.js` currently caps each delivery
  slot at 6 bookings/day (search for `>= 6`) — change that number to match
  your kitchen's real capacity.

## 6. Customising content

- **Business info** (address/phone/hours): already filled in with your real
  details in `index.html`, `contact.html`, and every page footer — search
  and replace if anything changes.
- **Colours/fonts**: all defined once at the top of `css/style.css` under
  `:root`, e.g. `--rose-500` is the pink CTA colour, `--cocoa-950` is the
  dark chocolate brown used in the header/footer.
- **Advance payment %** for custom cakes: `ADVANCE_PERCENT` in `js/config.js`.

## File map

```
index.html          Home page
menu.html            Full menu with category filters + add to cart
order.html           Custom cake booking (date/slot + advance payment)
cart.html            Cart + checkout + payment
contact.html          Address, phone, enquiry form
css/style.css        All styling and design tokens
js/config.js         ← the only file with your keys
js/supabaseClient.js Talks to the Supabase database
js/products.js       Product catalogue + rendering
js/cart.js           Cart stored in the browser (localStorage)
js/order.js          Custom cake booking logic
js/checkout.js       Cart checkout logic
js/payment.js        Razorpay payment popup
sql/schema.sql       Run once in Supabase SQL Editor to create tables
```
