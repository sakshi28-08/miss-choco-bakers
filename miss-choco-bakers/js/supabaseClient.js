/* ============================================================
   Supabase client + data-access helpers.
   Supabase IS the "no-code backend + database": you create
   tables by clicking in the Supabase dashboard (Table Editor),
   and Supabase auto-generates a secure REST API for them.
   This file is the only place that talks to that API.
   ============================================================ */

let supabaseClient = null;

function getSupabase() {
  if (window.MCB_CONFIG.DEMO_MODE) return null;
  if (supabaseClient) return supabaseClient;
  const { createClient } = supabase; // global `supabase` comes from the CDN script tag
  supabaseClient = createClient(
    window.MCB_CONFIG.SUPABASE_URL,
    window.MCB_CONFIG.SUPABASE_ANON_KEY
  );
  return supabaseClient;
}

/* ---------- Products ---------- */
async function fetchProducts() {
  const client = getSupabase();
  if (!client) return window.MCB_SEED_PRODUCTS; // demo fallback, see products.js

  const { data, error } = await client
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("category", { ascending: true });

  if (error) {
    console.error("Supabase fetchProducts error:", error);
    return window.MCB_SEED_PRODUCTS;
  }
  return data;
}

/* ---------- Cart order (add-to-cart checkout) ---------- */
async function createCartOrder(order) {
  const client = getSupabase();
  if (!client) {
    console.log("[DEMO MODE] Would insert into `orders` table:", order);
    return { id: "DEMO-" + Date.now(), ...order };
  }

  const { data, error } = await client
    .from("orders")
    .insert([order])
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function markOrderPaid(orderId, paymentId) {
  const client = getSupabase();
  if (!client) {
    console.log("[DEMO MODE] Would mark order paid:", orderId, paymentId);
    return true;
  }
  const { error } = await client
    .from("orders")
    .update({ status: "paid", razorpay_payment_id: paymentId })
    .eq("id", orderId);
  if (error) throw error;
  return true;
}

/* ---------- Custom cake bookings (order-booking system) ---------- */
async function createBooking(booking) {
  const client = getSupabase();
  if (!client) {
    console.log("[DEMO MODE] Would insert into `bookings` table:", booking);
    return { id: "DEMO-BK-" + Date.now(), ...booking };
  }

  const { data, error } = await client
    .from("bookings")
    .insert([booking])
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function markBookingPaid(bookingId, paymentId) {
  const client = getSupabase();
  if (!client) {
    console.log("[DEMO MODE] Would mark booking paid:", bookingId, paymentId);
    return true;
  }
  const { error } = await client
    .from("bookings")
    .update({ status: "confirmed", razorpay_payment_id: paymentId })
    .eq("id", bookingId);
  if (error) throw error;
  return true;
}

/* ---------- Booked-out slot check (prevents double-booking a slot) ---------- */
async function isSlotTaken(date, slot) {
  const client = getSupabase();
  if (!client) return false; // demo mode: never blocks

  const { count, error } = await client
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("delivery_date", date)
    .eq("delivery_slot", slot)
    .neq("status", "cancelled");

  if (error) {
    console.error("Supabase isSlotTaken error:", error);
    return false;
  }
  return (count || 0) >= 6; // allow up to 6 orders per slot — tune to your kitchen capacity
}
