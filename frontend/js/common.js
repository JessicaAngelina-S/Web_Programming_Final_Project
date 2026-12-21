// 每頁共用：導覽列、購物車
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

const current = load("user", null);
if (USE_MOCK && current?.role === "Admin" && current.email !== DEMO_ADMIN.email) localStorage.removeItem("user");

const getCart = () => load("cart", []);
function saveCart(cart) {
  const before = getCart();
  save("cart", cart);
  renderNav();
  if (!USE_MOCK && load("token", null)) api.syncCart(before, cart);
}
function addToCart(id) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) item.qty++; else cart.push({ id, qty: 1 });
  saveCart(cart);
}

function renderNav() {
  const user = load("user", null);
  const count = getCart().reduce((n, i) => n + i.qty, 0);
  const q = new URLSearchParams(location.search).get("q") || "";
  document.querySelector("nav").innerHTML = `
    <a class="logo" href="index.html">小舖<span>.</span></a>
    <form class="searchbar" action="index.html">
      <input name="q" id="search" placeholder="搜尋商品" value="${esc(q)}">
      <button>搜尋</button>
    </form>
    <div class="links">
      <a href="index.html">首頁</a>
      ${user ? `<a href="#" id="logout">${esc(user.name)}｜登出</a>` : `<a href="login.html">登入／註冊</a>`}
      <a href="orders.html">我的訂單</a>
      ${user?.role === "Admin" ? `<a href="admin.html">商品管理</a>` : ""}
      <a href="cart.html">🛒 購物車 <b>${count}</b></a>
    </div>`;
  document.getElementById("logout")?.addEventListener("click", e => {
    e.preventDefault();
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    if (!USE_MOCK) localStorage.removeItem("cart");
    location.reload();
  });
}
renderNav();
