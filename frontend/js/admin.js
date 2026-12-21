// 注意：管理員權限必須由後端檢查，前端擋不住有心人
// 非管理員直接導回首頁（真正的防護要靠後端 API 檢查 role）
if (load("user", null)?.role !== "Admin") location.replace("index.html");
const $ = id => document.getElementById(id);
const fields = ["name", "price", "stock", "category", "desc", "image"];
let products = [], editing = null;

async function refresh() {
  products = await api.getProducts();
  $("items").innerHTML = products.map(p => `<div class="card row">
    <span>${esc(p.name)}（NT$ ${Number(p.price)}）</span>
    <span><button data-edit="${esc(p.id)}">編輯</button>
    <button class="gray" data-del="${esc(p.id)}">刪除</button></span>
  </div>`).join("");
}

function reset() { editing = null; $("form").reset(); $("submit").textContent = "新增商品"; }

$("form").onsubmit = async e => {
  e.preventDefault();
  const data = Object.fromEntries(fields.map(f => [f, $(f).value.trim()]));
  data.price = Number(data.price);
  if ($("stock").value === "" || !Number.isInteger(Number(data.stock)) || Number(data.stock) < 0) return $("error").textContent = "庫存請填 0 以上的整數";
  data.stock = Number(data.stock);
  if (!data.name || !data.category || !(data.price > 0)) return $("error").textContent = "請填寫名稱、分類和大於 0 的價格";
  $("error").textContent = "";
  try {
    if (editing) await api.updateProduct(editing, data); else await api.createProduct(data);
    reset();
    await refresh();
  } catch (err) { $("error").textContent = err.message; }
};

$("items").onclick = async e => {
  const { edit, del } = e.target.dataset;
  try {
    if (edit) {
      const p = products.find(p => p.id === edit);
      fields.forEach(f => $(f).value = p[f] ?? "");
      editing = edit;
      $("submit").textContent = "儲存修改";
      scrollTo(0, 0);
    }
    if (del && confirm("確定刪除？")) { await api.deleteProduct(del); reset(); await refresh(); }
  } catch (err) { $("error").textContent = err.message; }
};
refresh().catch(err => $("items").textContent = err.message);
