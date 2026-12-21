const $ = id => document.getElementById(id);
let isRegister = false;

$("switch").onclick = e => {
  e.preventDefault();
  isRegister = !isRegister;
  $("name").hidden = !isRegister;
  $("title").textContent = $("submit").textContent = isRegister ? "註冊" : "登入";
  $("switch").textContent = isRegister ? "已有帳號？登入" : "還沒有帳號？註冊";
  $("error").textContent = "";
};

// 前端表單驗證
function validate({ name, email, password }) {
  if (isRegister && !name) return "請輸入姓名";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Email 格式不正確";
  if (password.length < 8) return "密碼至少 8 碼";
  return "";
}

$("form").onsubmit = async e => {
  e.preventDefault();
  const data = { name: $("name").value.trim(), email: $("email").value.trim(), password: $("password").value };
  $("error").textContent = validate(data);
  if ($("error").textContent) return;
  try {
    if (isRegister) await api.register(data);
    await api.login(data);
    location.href = "index.html";
  } catch (err) { $("error").textContent = err.message; }
};
