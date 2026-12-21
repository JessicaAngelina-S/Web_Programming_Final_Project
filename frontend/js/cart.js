const items = document.getElementById("items");
let products = [];

function render() {
  // 只留下仍存在的商品
  const cart = getCart().filter(i => products.some(p => p.id === i.id));
  saveCart(cart);
  let total = 0;
  items.innerHTML = cart.map(i => {
    const p = products.find(p => p.id === i.id);
    total += p.price * i.qty;
    return `<div class="card row">
      <span>${esc(p.icon || "📦")} ${esc(p.name)}</span>
      <span class="price">NT$ ${Number(p.price)}</span>
      <input type="number" min="1" max="99" value="${Number(i.qty)}" data-id="${esc(i.id)}">
      <button class="gray" data-remove="${esc(i.id)}">移除</button>
    </div>`;
  }).join("") || '<p>購物車是空的，<a class="price" href="index.html">去逛逛</a></p>';
  document.getElementById("total").textContent = cart.length ? `總計：NT$ ${total}` : "";
}

items.addEventListener("change", e => {
  const qty = Math.min(99, Math.max(1, Math.floor(e.target.value) || 1));
  saveCart(getCart().map(i => i.id === e.target.dataset.id ? { ...i, qty } : i));
  render();
});
items.addEventListener("click", e => {
  if (!e.target.dataset.remove) return;
  saveCart(getCart().filter(i => i.id !== e.target.dataset.remove));
  render();
});
api.getProducts().then(data => { products = data; render(); }).catch(err => items.textContent = err.message);
