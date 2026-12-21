const $ = id => document.getElementById(id);
if (!load("user", null)) location.href = "login.html";

$("form").onsubmit = async e => {
  e.preventDefault();
  const order = Object.fromEntries(["recipient", "phone", "address", "payment"].map(f => [f, $(f).value.trim()]));
  order.items = getCart().map(i => ({ productId: i.id, qty: i.qty }));
  const error = !order.items.length ? "購物車是空的"
    : !order.recipient ? "請輸入收件人"
    : !/^09\d{8}$/.test(order.phone) ? "手機格式不正確"
    : !order.address ? "請輸入地址" : "";
  $("error").textContent = error;
  if (error) return;
  $("submit").disabled = true;
  try {
    await api.createOrder(order);
    save("cart", []);
    location.href = "orders.html#done";
  } catch (err) { $("error").textContent = err.message; $("submit").disabled = false; }
};
