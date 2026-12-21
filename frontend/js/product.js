const detail = document.getElementById("detail");
api.getProduct(decodeURIComponent(location.hash.slice(1))).then(p => {
  if (!p) return detail.textContent = "找不到商品";
  detail.className = "detail";
  detail.innerHTML = `
    <div class="pic">${p.image ? `<img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)}">` : esc(p.icon || "📦")}</div>
    <div><h1>${esc(p.name)}</h1><p class="muted">${esc(p.category)}</p><p>${esc(p.desc || "")}</p>${p.source ? `<p class="muted"><a href="${esc(p.source)}" target="_blank" rel="noopener">照片來源：Unsplash ↗</a></p>` : ""}</div>
    <div class="card buy">
      <p class="price">NT$ ${Number(p.price)}</p>
      <p class="muted">${p.stock === 0 ? "已售完" : "庫存 " + Number(p.stock ?? 0)}</p>
      <button id="add" ${p.stock === 0 ? "disabled" : ""}>加入購物車</button>
    </div>`;
  document.getElementById("add").onclick = e => { addToCart(p.id); e.target.textContent = "已加入 ✓"; };
}).catch(err => detail.textContent = err.message);
