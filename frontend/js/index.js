const list = document.getElementById("list");
const sort = document.getElementById("sort");
const cats = document.getElementById("cats");
let products = [], category = "";

function render() {
  const kw = document.getElementById("search").value.trim().toLowerCase();
  const shown = products.filter(p =>
    p.name.toLowerCase().includes(kw) && (!category || p.category === category));
  if (sort.value) shown.sort((a, b) => sort.value === "asc" ? a.price - b.price : b.price - a.price);
  list.innerHTML = shown.map(p => `
    <div class="card">
      <a href="product.html#${encodeURIComponent(p.id)}">
        <div class="pic">${p.image ? `<img loading="lazy" src="${esc(p.image)}" alt="" style="max-width:100%">` : esc(p.icon || "📦")}</div>
        <h3>${esc(p.name)}</h3>
      </a>
      <p class="price">NT$ ${Number(p.price)}</p>
      <button data-id="${esc(p.id)}">加入購物車</button>
    </div>`).join("") || "<p>找不到商品</p>";
}

list.addEventListener("click", e => {
  if (!e.target.dataset.id) return;
  addToCart(e.target.dataset.id);
  e.target.textContent = "已加入 ✓";
  setTimeout(() => e.target.textContent = "加入購物車", 800);
});
// 搜尋框在導覽列，輸入時即時過濾
document.querySelector("nav").addEventListener("input", render);
document.querySelector("nav").addEventListener("submit", e => { e.preventDefault(); render(); });
sort.addEventListener("change", render);
cats.addEventListener("click", e => {
  if (e.target.dataset.cat === undefined) return;
  category = e.target.dataset.cat;
  [...cats.children].forEach(b => b.classList.toggle("active", b === e.target));
  render();
});

api.getProducts().then(data => {
  products = data;
  cats.innerHTML = ["", ...new Set(data.map(p => p.category))].map(c =>
    `<button data-cat="${esc(c)}" class="${c ? "" : "active"}">${esc(c || "全部")}</button>`).join("");
  render();
}).catch(err => list.textContent = err.message);
