// 資料層：所有頁面都透過這裡拿資料。
// 後端完成後：把 USE_MOCK 改成 false，API_URL 改成後端網址即可。
const USE_MOCK = true;
const API_URL = "http://localhost:3000/api";

const SEED = [
  { id: "1", name: "無線耳機", price: 990,  category: "3C",   icon: "🎧", stock: 10, desc: "藍牙連線，續航 20 小時。", image: "https://images.unsplash.com/photo-1563210231-e3cf403d1292?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/black-philips-headphones-rG4bhFq7jxo" },
  { id: "2", name: "後背包",   price: 750,  category: "配件", icon: "🎒", stock: 10, desc: "可放 15 吋筆電。", image: "https://images.unsplash.com/photo-1681334921874-5bafe8acf433?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/a-black-backpack-sitting-on-the-ground-43xpOwurMEI" },
  { id: "3", name: "智慧手錶", price: 1990, category: "3C",   icon: "⌚", stock: 10, desc: "心率與步數紀錄。", image: "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/black-g208-smart-watch-QhF3YGsDrYk" },
  { id: "4", name: "馬克杯",   price: 250,  category: "生活", icon: "☕", stock: 10, desc: "350 ml 陶瓷杯。", image: "https://images.unsplash.com/photo-1618038686906-31b529f2342a?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/white-ceramic-mug-with-coffee-on-white-textile-1kz8pG2FCk4" },
  { id: "5", name: "運動鞋",   price: 1480, category: "配件", icon: "👟", stock: 10, desc: "輕量透氣。", image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/unpaired-gray-nike-running-shoe-LxVxPA1LOVM" },
  { id: "6", name: "檯燈",     price: 560,  category: "生活", icon: "💡", stock: 10, desc: "三段亮度調整。", image: "https://images.unsplash.com/photo-1524820801657-fd59673fbb05?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/grey-desk-lamp-on-top-of-office-desk-U6EXlQCZ938" },
  { id: "7", name: "藍牙耳塞耳機", price: 1290, category: "3C", icon: "🎧", stock: 10, desc: "藍牙耳塞耳機，展示用商品。", image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/shallow-focus-photo-of-apple-airpods-AgLMrojqjAM" },
  { id: "8", name: "運動藍牙耳機", price: 890, category: "3C", icon: "🎧", stock: 10, desc: "運動藍牙耳機，展示用商品。", image: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/black-and-blue-bluetooth-earbuds-qt9_OfTaaeY" },
  { id: "9", name: "有線耳機", price: 290, category: "3C", icon: "🎧", stock: 10, desc: "有線耳機，展示用商品。", image: "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/apple-earpods-on-white-surface-lIgFLLDdqMk" },
  { id: "10", name: "耳罩式耳機", price: 1690, category: "3C", icon: "🎧", stock: 10, desc: "耳罩式耳機，展示用商品。", image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/black-and-silver-headphones-on-white-surface-LSNJ-pltdu8" },
  { id: "11", name: "遊戲手把", price: 1190, category: "3C", icon: "🎮", stock: 10, desc: "遊戲手把，展示用商品。", image: "https://images.unsplash.com/photo-1655560378428-7605bda51749?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/a-black-video-game-controller-_h50cvQCj_M" },
  { id: "12", name: "桌上型麥克風", price: 1590, category: "3C", icon: "🎙️", stock: 10, desc: "桌上型麥克風，展示用商品。", image: "https://images.unsplash.com/photo-1618754246388-ef8a6be60ed6?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/black-microphone-on-brown-wooden-desk-VH26Lvr77tA" },
  { id: "13", name: "鍵盤滑鼠組", price: 1390, category: "3C", icon: "⌨️", stock: 10, desc: "鍵盤滑鼠組，展示用商品。", image: "https://images.unsplash.com/photo-1652819804299-eea887780ca7?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/a-close-up-of-a-computer-mouse-and-keyboard-uBfEf0339uI" },
  { id: "14", name: "掌上遊戲機", price: 8990, category: "3C", icon: "🎮", stock: 10, desc: "掌上遊戲機，展示用商品。", image: "https://images.unsplash.com/photo-1630168402555-b1fc485fc95c?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/black-and-silver-nintendo-switch-Y9duQ_k6Mkc" },
  { id: "15", name: "手機充電組", price: 490, category: "3C", icon: "🔌", stock: 10, desc: "手機充電組，展示用商品。", image: "https://images.unsplash.com/photo-1677145503731-87bfe49e5c67?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/a-cell-phone-with-a-charger-and-a-charger-attached-to-it-YZHHrVhyc9I" },
  { id: "16", name: "簡約白色手錶", price: 1290, category: "配件", icon: "⌚", stock: 10, desc: "簡約白色手錶，展示用商品。", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/round-white-watch-with-white-band-2cFZ_FB08UM" },
  { id: "17", name: "紅色慢跑鞋", price: 1680, category: "配件", icon: "👟", stock: 10, desc: "紅色慢跑鞋，展示用商品。", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/unpaired-red-nike-sneaker-164_6wVEHfI" },
  { id: "18", name: "綠黑運動鞋", price: 1880, category: "配件", icon: "👟", stock: 10, desc: "綠黑運動鞋，展示用商品。", image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/green-and-black-nike-athletic-shoe-kP6knT7tjn4" },
  { id: "19", name: "酒紅帆布鞋", price: 980, category: "配件", icon: "👟", stock: 10, desc: "酒紅帆布鞋，展示用商品。", image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/unpaired-maroon-plimsoll-on-top-of-yellow-textile-a-QH9MAAVNI" },
  { id: "20", name: "白紅運動鞋", price: 1580, category: "配件", icon: "👟", stock: 10, desc: "白紅運動鞋，展示用商品。", image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/white-and-red-nike-athletic-shoe-J2-wAQDckus" },
  { id: "21", name: "白色休閒鞋", price: 1380, category: "配件", icon: "👟", stock: 10, desc: "白色休閒鞋，展示用商品。", image: "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/white-sneaker-on-athletic-clothing-SD9Jyl1xNQ4" },
  { id: "22", name: "白橘運動鞋", price: 1780, category: "配件", icon: "👟", stock: 10, desc: "白橘運動鞋，展示用商品。", image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/pair-of-white-and-orange-athletic-shoes-on-white-box-dwKiHoqqxk8" },
  { id: "23", name: "棕色復古鞋", price: 1490, category: "配件", icon: "👟", stock: 10, desc: "棕色復古鞋，展示用商品。", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/brown-nike-sneaker-on-yellow-textile-NOpsC3nWTzY" },
  { id: "24", name: "透氣白球鞋", price: 1280, category: "配件", icon: "👟", stock: 10, desc: "透氣白球鞋，展示用商品。", image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/white-sneaker-on-dark-background-NUoPWImmjCU" },
  { id: "25", name: "暖光桌燈", price: 690, category: "生活", icon: "💡", stock: 10, desc: "暖光桌燈，展示用商品。", image: "https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/brown-and-white-table-lamp-with-light-pdIwPL3HU2s" },
  { id: "26", name: "木質底座燈", price: 850, category: "生活", icon: "💡", stock: 10, desc: "木質底座燈，展示用商品。", image: "https://images.unsplash.com/photo-1769255119650-f658d3dbc397?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/a-modern-lamp-with-a-wooden-base-glows-softly-VdrwI_63-Po" },
  { id: "27", name: "立燈", price: 1290, category: "生活", icon: "💡", stock: 10, desc: "立燈，展示用商品。", image: "https://images.unsplash.com/photo-1621177555630-b861919c864f?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/orange-and-black-floor-lamp-_bzFLkJyY6o" },
  { id: "28", name: "白色桌燈", price: 620, category: "生活", icon: "💡", stock: 10, desc: "白色桌燈，展示用商品。", image: "https://images.unsplash.com/photo-1580130281320-0ef0754f2bf7?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/a-white-table-lamp-sitting-on-top-of-a-wooden-table-AgU9-qsNc1Y" },
  { id: "29", name: "金色桌燈", price: 990, category: "生活", icon: "💡", stock: 10, desc: "金色桌燈，展示用商品。", image: "https://images.unsplash.com/photo-1542728928-1413d1894ed1?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/gold-table-almp-VDPauwJ_sHo" },
  { id: "30", name: "床頭氛圍燈", price: 750, category: "生活", icon: "💡", stock: 10, desc: "床頭氛圍燈，展示用商品。", image: "https://images.unsplash.com/photo-1753932847231-7949af383b98?w=600&h=600&fit=crop&q=75&auto=format", source: "https://unsplash.com/photos/a-glowing-lamp-sits-next-to-a-vase-and-books--Gem15xQAE4" },
];

// localStorage 存取
const load = (key, fallback) => JSON.parse(localStorage.getItem(key)) ?? fallback;
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

async function request(path, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  const token = load("token", null);
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(API_URL + path, { method, headers, keepalive: true, body: body && JSON.stringify(body) });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data?.message || "發生錯誤");
  return data;
}

const fromProduct = p => p && { ...p, id: p.id ?? p._id, desc: p.description ?? p.desc };
const toProduct = p => ({ name: p.name, price: p.price, stock: p.stock, category: p.category, description: p.desc, image: p.image });
const fromCart = list => list.map(i => ({ id: i.productId, qty: i.quantity }));
const fromOrder = o => ({ ...o, id: o.id ?? o._id, items: o.items.map(i => ({ ...i, qty: i.quantity ?? i.qty })) });
// 依序送出購物車變更；keepalive 讓換頁時請求不會中斷
let cartQueue = Promise.resolve();

// 只供假資料展示用；正式的密碼雜湊與驗證在後端 (argon2)
const hashPassword = async text => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))),
  b => b.toString(16).padStart(2, "0")).join("");

// 假資料模式的展示用管理員信箱；正式版由資料庫的 role 決定
const DEMO_ADMIN = { name: "管理員", email: "admin0@gmail.com", hash: "7e071fd9b023ed8f18458a73613a0834f6220bd5cc50357ba3493c6040a9ea8c" }; // 內建帳號

const api = {
  async getProducts() {
    return USE_MOCK ? load("products_v4", SEED) : (await request("/products")).map(fromProduct);
  },
  async getProduct(id) {
    if (!USE_MOCK) return fromProduct(await request("/products/" + encodeURIComponent(id)));
    return (await api.getProducts()).find(p => p.id === id);
  },
  async createProduct(product) {
    if (!USE_MOCK) return request("/products", "POST", toProduct(product));
    save("products_v4", [...await api.getProducts(), { ...product, id: String(Date.now()) }]);
  },
  async updateProduct(id, product) {
    if (!USE_MOCK) return request("/products/" + encodeURIComponent(id), "PUT", toProduct(product));
    save("products_v4", (await api.getProducts()).map(p => p.id === id ? { ...p, ...product } : p));
  },
  async deleteProduct(id) {
    if (!USE_MOCK) return request("/products/" + encodeURIComponent(id), "DELETE");
    save("products_v4", (await api.getProducts()).filter(p => p.id !== id));
  },
  // 購物車：假資料模式只存在瀏覽器；接後端後同步到 carts
  async getServerCart() { return fromCart(await request("/cart")); },
  syncCart(before, after) {
    const jobs = [];
    for (const i of after) {
      const old = before.find(o => o.id === i.id);
      if (!old) jobs.push(["/cart", "POST", { productId: i.id, quantity: i.qty }]);
      else if (old.qty !== i.qty) jobs.push(["/cart/" + i.id, "PUT", { quantity: i.qty }]);
    }
    before.filter(o => !after.some(i => i.id === o.id)).forEach(o => jobs.push(["/cart/" + o.id, "DELETE"]));
    jobs.forEach(j => cartQueue = cartQueue.then(() => request(...j)).catch(err => alert("購物車同步失敗：" + err.message)));
  },
  // 訂單
  async createOrder(order) {
    if (!USE_MOCK) { await cartQueue; return request("/orders", "POST", order); }
    const products = await api.getProducts();
    const items = order.items.map(i => {
      const p = products.find(p => p.id === i.productId);
      return { ...i, name: p.name, price: p.price };
    });
    save("orders", [...load("orders", []), { ...order, items, id: String(Date.now()), userEmail: load("user", {}).email,
      total: items.reduce((n, i) => n + i.price * i.qty, 0), status: "Pending", createdAt: new Date().toISOString() }]);
  },
  async getOrders() {
    if (!USE_MOCK) return (await request("/orders")).map(fromOrder);
    return load("orders", []).filter(o => o.userEmail === load("user", {}).email).reverse();
  },
  // 假資料模式：只保存密碼雜湊值
  async register({ name, email, password }) {
    if (!USE_MOCK) return request("/auth/register", "POST", { username: name, email, password });
    const users = load("users", []);
    if (email.toLowerCase() === DEMO_ADMIN.email) throw new Error("這個 Email 已註冊");
    if (users.some(u => u.email === email && u.hash)) throw new Error("這個 Email 已註冊");
    save("users", [...users.filter(u => u.email !== email), { name, email, hash: await hashPassword(password) }]);
  },
  async login({ email, password }) {
    if (!USE_MOCK) {
      const data = await request("/auth/login", "POST", { email, password });
      save("token", data.token);
      save("user", { ...data.user, name: data.user.username });
      // 登入前加的商品併入資料庫購物車
      for (const i of load("cart", [])) await request("/cart", "POST", { productId: i.id, quantity: i.qty }).catch(console.error);
      return save("cart", await api.getServerCart());
    }
    const isAdmin = email.toLowerCase() === DEMO_ADMIN.email;
    const user = isAdmin ? DEMO_ADMIN : load("users", []).find(u => u.email === email);
    if (!user?.hash) throw new Error("找不到帳號，請先註冊");
    if (user.hash !== await hashPassword(password)) throw new Error("密碼錯誤");
    save("user", { name: user.name, email: user.email, role: isAdmin ? "Admin" : "Customer" });
  },
};
