/* ============================================================
   Seed catalogue — used automatically until you connect Supabase
   (or forever, if you prefer editing this file over a database).
   Once DEMO_MODE is false, real data comes from the `products`
   table instead and this array is ignored.
   ============================================================ */
window.MCB_SEED_PRODUCTS = [
  { id: 1, category: "Cakes", name: "Dark Chocolate Truffle", description: "Rich cocoa sponge, ganache-soaked, dark chocolate shavings.", price: 650, unit: "1kg", initial: "T" },
  { id: 2, category: "Cakes", name: "Belgian Choco Fudge", description: "Layers of fudge frosting over a moist chocolate base.", price: 700, unit: "1kg", initial: "F" },
  { id: 3, category: "Cakes", name: "Red Velvet Classic", description: "Cream-cheese frosted red velvet, eggless option available.", price: 750, unit: "1kg", initial: "R" },
  { id: 4, category: "Cakes", name: "Butterscotch Crunch", description: "Caramelised butterscotch praline folded through soft sponge.", price: 620, unit: "1kg", initial: "B" },
  { id: 5, category: "Pastries", name: "Choco Truffle Pastry", description: "Single-serve truffle pastry, our best seller.", price: 90, unit: "each", initial: "P" },
  { id: 6, category: "Pastries", name: "Blackforest Pastry", description: "Cherry compote, whipped cream, dark chocolate curls.", price: 95, unit: "each", initial: "P" },
  { id: 7, category: "Pastries", name: "Pineapple Pastry", description: "Light sponge, fresh cream, pineapple chunks.", price: 80, unit: "each", initial: "P" },
  { id: 8, category: "Cupcakes", name: "Choco Chip Cupcake", description: "Soft vanilla base loaded with chocolate chips.", price: 60, unit: "each", initial: "C" },
  { id: 9, category: "Cupcakes", name: "Red Velvet Cupcake", description: "Mini red velvet with cream-cheese swirl.", price: 65, unit: "each", initial: "C" },
  { id: 10, category: "Cookies", name: "Choco Chip Cookies", description: "Crisp-edged, chewy centre. Box of 6.", price: 150, unit: "box of 6", initial: "K" },
  { id: 11, category: "Cookies", name: "Oatmeal Raisin Cookies", description: "Wholesome oats and raisins. Box of 6.", price: 140, unit: "box of 6", initial: "K" },
  { id: 12, category: "Breads", name: "Whole Wheat Loaf", description: "Fresh baked daily, no maida.", price: 90, unit: "1 loaf", initial: "L" }
];

const CATEGORY_ORDER = ["Cakes", "Pastries", "Cupcakes", "Cookies", "Breads"];

function renderProductCard(p) {
  const media = p.image_url
    ? `<div class="product-media" style="background:none;padding:0;"><img src="${p.image_url}" alt="${p.name}" style="width:100%;height:150px;object-fit:cover;"></div>`
    : `<div class="product-media" aria-hidden="true">${p.initial || p.name.charAt(0)}</div>`;
  return `
    <article class="product-card">
      ${media}
      <div class="product-body">
        <h4>${p.name}</h4>
        <p class="desc">${p.description || ""}</p>
        <div class="product-foot">
          <span class="price">₹${p.price} <small style="font-weight:400;color:var(--cocoa-600)">/ ${p.unit}</small></span>
          <button class="add-btn" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}" data-unit="${p.unit}">Add</button>
        </div>
      </div>
    </article>`;
}

async function initMenu(targetGridId, filterRowId, opts = {}) {
  const grid = document.getElementById(targetGridId);
  const filterRow = filterRowId ? document.getElementById(filterRowId) : null;
  if (!grid) return;

  grid.innerHTML = `<p class="hint">Loading today's bakes…</p>`;
  let products = await fetchProducts();
  if (opts.limit) products = products.slice(0, opts.limit);

  const categories = ["All", ...CATEGORY_ORDER.filter(c => products.some(p => p.category === c))];

  function draw(activeCat) {
    const list = activeCat === "All" ? products : products.filter(p => p.category === activeCat);
    grid.innerHTML = list.map(renderProductCard).join("") || `<p class="hint">No items yet — add some in Supabase → products table.</p>`;
    grid.querySelectorAll(".add-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        addToCart({
          id: btn.dataset.id,
          name: btn.dataset.name,
          price: Number(btn.dataset.price),
          unit: btn.dataset.unit,
          qty: 1
        });
        showToast(`${btn.dataset.name} added to cart`);
      });
    });
  }

  if (filterRow) {
    filterRow.innerHTML = categories.map((c, i) =>
      `<button class="filter-chip ${i === 0 ? "active" : ""}" data-cat="${c}">${c}</button>`
    ).join("");
    filterRow.querySelectorAll(".filter-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        filterRow.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        draw(chip.dataset.cat);
      });
    });
  }

  draw("All");
}
