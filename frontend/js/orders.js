document.getElementById("done").hidden = location.hash !== "#done";
const list = document.getElementById("list");
if (!load("user", null)) location.href = "login.html";
else api.getOrders().then(orders => {
  list.innerHTML = orders.map(o => `<div class="card" style="margin-bottom:10px">
    <p class="muted">${esc(new Date(o.createdAt).toLocaleString("zh-TW"))}｜${esc({ Pending: "待處理", Processing: "處理中", Shipped: "已出貨", Completed: "已完成", Cancelled: "已取消" }[o.status] || o.status)}</p>
    ${o.items.map(i => `<p>${esc(i.name)} × ${Number(i.qty)}</p>`).join("")}
    <p class="price">總計：NT$ ${Number(o.total)}</p>
  </div>`).join("") || "<p>目前沒有訂單</p>";
}).catch(err => list.textContent = err.message);
