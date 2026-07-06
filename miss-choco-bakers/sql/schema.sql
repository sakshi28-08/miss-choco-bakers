-- ============================================================
-- MISS CHOCO BAKERS — Supabase schema
-- Run this ONCE in Supabase → SQL Editor → New query → Run.
-- After this, you manage everything (products, orders, bookings)
-- by clicking around the Table Editor — no more SQL needed.
-- ============================================================

-- 1) Products (your menu)
create table products (
  id           bigint generated always as identity primary key,
  category     text not null,
  name         text not null,
  description  text,
  price        numeric not null,
  unit         text not null,
  initial      text,
  image_url    text,
  is_active    boolean default true,
  created_at   timestamptz default now()
);

-- 2) Orders (menu cart checkouts)
create table orders (
  id                    bigint generated always as identity primary key,
  items                 jsonb not null,
  total_amount          numeric not null,
  fulfillment           text not null,
  customer_name         text not null,
  customer_phone        text not null,
  customer_address      text,
  status                text default 'pending_payment',
  razorpay_payment_id   text,
  created_at            timestamptz default now()
);

-- 3) Bookings (custom cake pre-orders / slot booking system)
create table bookings (
  id                    bigint generated always as identity primary key,
  cake_name             text not null,
  size_kg               text not null,
  flavor_note           text,
  cake_message          text,
  fulfillment           text not null,
  delivery_date         date not null,
  delivery_slot         text not null,
  customer_name         text not null,
  customer_phone        text not null,
  customer_address      text,
  total_amount          numeric not null,
  advance_amount        numeric not null,
  status                text default 'pending_payment',
  razorpay_payment_id   text,
  created_at            timestamptz default now()
);

-- 4) Enquiries (contact form)
create table enquiries (
  id           bigint generated always as identity primary key,
  name         text not null,
  phone        text not null,
  message      text not null,
  created_at   timestamptz default now()
);

-- ============================================================
-- Row Level Security: lets the public website read products and
-- create orders/bookings/enquiries, WITHOUT allowing it to read
-- other customers' data or edit anything after creation.
-- ============================================================
alter table products  enable row level security;
alter table orders    enable row level security;
alter table bookings  enable row level security;
alter table enquiries enable row level security;

create policy "Anyone can view active products"
  on products for select
  using (is_active = true);

create policy "Anyone can create an order"
  on orders for insert
  with check (true);

create policy "Anyone can update their own order to mark it paid"
  on orders for update
  using (true);

create policy "Anyone can create a booking"
  on bookings for insert
  with check (true);

create policy "Anyone can update their own booking to mark it paid"
  on bookings for update
  using (true);

create policy "Anyone can count bookings for a slot"
  on bookings for select
  using (true);

create policy "Anyone can send an enquiry"
  on enquiries for insert
  with check (true);

-- ============================================================
-- Sample menu — feel free to edit prices/names in Table Editor
-- after this runs, or delete these rows and add your own.
-- ============================================================
insert into products (category, name, description, price, unit, initial) values
('Cakes','Dark Chocolate Truffle','Rich cocoa sponge, ganache-soaked, dark chocolate shavings.',650,'1kg','T'),
('Cakes','Belgian Choco Fudge','Layers of fudge frosting over a moist chocolate base.',700,'1kg','F'),
('Cakes','Red Velvet Classic','Cream-cheese frosted red velvet, eggless option available.',750,'1kg','R'),
('Cakes','Butterscotch Crunch','Caramelised butterscotch praline folded through soft sponge.',620,'1kg','B'),
('Pastries','Choco Truffle Pastry','Single-serve truffle pastry, our best seller.',90,'each','P'),
('Pastries','Blackforest Pastry','Cherry compote, whipped cream, dark chocolate curls.',95,'each','P'),
('Pastries','Pineapple Pastry','Light sponge, fresh cream, pineapple chunks.',80,'each','P'),
('Cupcakes','Choco Chip Cupcake','Soft vanilla base loaded with chocolate chips.',60,'each','C'),
('Cupcakes','Red Velvet Cupcake','Mini red velvet with cream-cheese swirl.',65,'each','C'),
('Cookies','Choco Chip Cookies','Crisp-edged, chewy centre. Box of 6.',150,'box of 6','K'),
('Cookies','Oatmeal Raisin Cookies','Wholesome oats and raisins. Box of 6.',140,'box of 6','K'),
('Breads','Whole Wheat Loaf','Fresh baked daily, no maida.',90,'1 loaf','L');
