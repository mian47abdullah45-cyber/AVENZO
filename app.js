
import {
  auth, db, googleProvider, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signInWithPopup, signOut,
  onAuthStateChanged, updateProfile, collection, addDoc, getDocs,
  getDoc, doc, setDoc, updateDoc, deleteDoc, query, where,
  orderBy, onSnapshot, serverTimestamp
} from "./firebase.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const page = document.body.dataset.page;

const categories = [
  ["Electronics","📱"],["Machinery","⚙️"],["Clothing & Apparel","👕"],
  ["Home & Garden","🏡"],["Agriculture","🌾"],["Beauty & Personal Care","🧴"],
  ["Automotive","🚗"],["Packaging","📦"],["Construction","🏗️"],
  ["Sports & Outdoors","⚽"],["Food & Beverages","🍯"],["Other","🌐"]
];

function safe(value="") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}
function status(message, error=false) {
  const el = $("#status");
  if (el) { el.textContent = message; el.className = "status" + (error ? " error" : ""); }
}
function money(p, currency="USD") {
  const n = Number(p);
  return Number.isFinite(n) ? `${currency} ${n.toLocaleString()}` : safe(p);
}
function logo() {
  return `<svg viewBox="0 0 64 64" aria-label="AVENZO logo">
    <defs><linearGradient id="ag" x1="0" x2="1" y1="0" y2="1">
    <stop stop-color="#1769e0"/><stop offset="1" stop-color="#20c6d7"/></linearGradient></defs>
    <rect x="2" y="2" width="60" height="60" rx="17" fill="#10243e"/>
    <path d="M13 44 29 14h7l16 30H40l-7-15-7 15z" fill="url(#ag)"/>
    <path d="M34 37h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}
function renderShell() {
  const header = $("#site-header");
  if (header) header.innerHTML = `
    <div class="topline">AVENZO · INTERNATIONAL B2B TRADE · CONNECT WITH GLOBAL SUPPLIERS</div>
    <nav class="nav">
      <a class="brand" href="index.html">${logo()}<span><span class="brand-name">AVENZO</span><br><span class="brand-tag">GLOBAL TRADE NETWORK</span></span></a>
      <div class="nav-spacer"></div>
      <div class="navlinks">
        <a href="products.html">Products</a>
        <a href="categories.html">Categories</a>
        <a href="sell.html">Sell</a>
        <a href="messages.html">Messages</a>
        <a href="account.html">My Account</a>
      </div>
      <a class="btn secondary" href="login.html" id="nav-login">Sign in</a>
    </nav>`;
  const footer = $("#site-footer");
  if (footer) footer.innerHTML = `<div class="footer">
    <strong style="font-size:22px;letter-spacing:2px">AVENZO</strong><br>
    Global Trade, One Marketplace<br>
    <small>Connecting buyers and sellers around the world.<br>
    Founded by Mian Abdullah Gulzar · Pakistan</small>
  </div>`;
}
renderShell();

let currentUser = null;
onAuthStateChanged(auth, user => {
  currentUser = user;
  const navLogin = $("#nav-login");
  if (navLogin && user) {
    navLogin.textContent = "Signed in";
    navLogin.href = "account.html";
  }
  if (page === "account") loadAccount();
  if (page === "messages") initMessages();
});

function productCard(p) {
  const image = /^https:\/\//i.test(p.imageUrl || "")
    ? p.imageUrl : "https://placehold.co/600x400/eaf0f8/10243e?text=AVENZO";
  return `<article class="card">
    <a href="product.html?id=${encodeURIComponent(p.id)}">
      <img class="product-image" loading="lazy" src="${safe(image)}" alt="${safe(p.name)}"
       onerror="this.onerror=null;this.src='https://placehold.co/600x400/eaf0f8/10243e?text=AVENZO'">
    </a>
    <div class="card-body">
      <span class="pill">${safe(p.category || "Other")}</span>
      <h3 style="margin-top:10px">${safe(p.name)}</h3>
      <div class="price">${money(p.price, p.currency || "USD")}</div>
      <div class="muted">MOQ: ${safe(p.moq || "Contact seller")}</div>
      <div class="muted">${safe(p.country || "International")}</div>
      <div class="card-actions">
        <a class="btn secondary" href="product.html?id=${encodeURIComponent(p.id)}">Details</a>
        <a class="btn" href="messages.html?to=${encodeURIComponent(p.ownerUid)}&name=${encodeURIComponent(p.sellerName || "Seller")}">Message</a>
      </div>
    </div>
  </article>`;
}
async function getProducts() {
  const snap = await getDocs(query(collection(db,"products"), where("status","==","approved")));
  return snap.docs.map(d => ({id:d.id,...d.data()}));
}
async function loadProductGrid(target="#product-grid", opts={}) {
  const grid = $(target);
  if (!grid) return [];
  grid.innerHTML = `<div class="empty">Loading products…</div>`;
  try {
    let products = await getProducts();
    if (opts.category) products = products.filter(p => p.category === opts.category);
    if (opts.search) {
      const s = opts.search.toLowerCase();
      products = products.filter(p => `${p.name} ${p.description} ${p.category} ${p.country}`.toLowerCase().includes(s));
    }
    if (opts.country) products = products.filter(p => p.country === opts.country);
    if (opts.sort === "low") products.sort((a,b)=>Number(a.price)-Number(b.price));
    if (opts.sort === "high") products.sort((a,b)=>Number(b.price)-Number(a.price));
    if (opts.sort === "new") products.sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
    grid.innerHTML = products.length ? products.map(productCard).join("") :
      `<div class="empty">No products found yet. Be the first to list a product.</div>`;
    return products;
  } catch (e) {
    grid.innerHTML = `<div class="empty">Products load nahi huay. Firestore rules aur internet check karein.</div>`;
    console.error(e); return [];
  }
}
function renderCategories(target="#category-grid") {
  const grid = $(target);
  if (!grid) return;
  grid.innerHTML = categories.map(([name,emoji]) =>
    `<a class="category" href="products.html?category=${encodeURIComponent(name)}"><span>${emoji}</span>${safe(name)}</a>`
  ).join("");
}

// HOME
if (page === "home") {
  renderCategories();
  loadProductGrid("#product-grid", {sort:"new"});
  $("#home-search")?.addEventListener("submit", e => {
    e.preventDefault();
    location.href = "products.html?q=" + encodeURIComponent($("#home-q").value.trim());
  });
}

// PRODUCTS
if (page === "products") {
  renderCategories("#mini-categories");
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  if ($("#search-q")) $("#search-q").value = q;
  if ($("#category-filter")) $("#category-filter").value = category;
  if ($("#category-filter")) {
    $("#category-filter").innerHTML = `<option value="">All categories</option>` +
      categories.map(([n])=>`<option>${safe(n)}</option>`).join("");
    $("#category-filter").value = category;
  }
  const refresh = () => loadProductGrid("#product-grid", {
    search: $("#search-q")?.value.trim(),
    category: $("#category-filter")?.value,
    country: $("#country-filter")?.value.trim(),
    sort: $("#sort-filter")?.value
  });
  $("#filters")?.addEventListener("submit", e => { e.preventDefault(); refresh(); });
  $("#sort-filter")?.addEventListener("change", refresh);
  refresh();
}

// SELL
if (page === "sell") {
  $("#product-form")?.addEventListener("submit", async e => {
    e.preventDefault();
    if (!currentUser) { location.href = "login.html?next=sell.html"; return; }
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")||"").trim();
    const price = Number(f.get("price"));
    const imageUrl = String(f.get("imageUrl")||"").trim();
    if (!name || !Number.isFinite(price) || price < 0) return status("Product name aur valid price enter karein.", true);
    if (!/^https:\/\//i.test(imageUrl)) return status("Image URL https:// se shuru hona chahiye.", true);
    const button = e.currentTarget.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      await addDoc(collection(db,"products"), {
        name, price, currency: String(f.get("currency")||"USD"),
        category: String(f.get("category")||"Other"),
        country: String(f.get("country")||""),
        moq: String(f.get("moq")||""),
        imageUrl, description: String(f.get("description")||"").trim(),
        ownerUid: currentUser.uid,
        sellerName: currentUser.displayName || currentUser.email,
        status: "approved", createdAt: serverTimestamp()
      });
      status("Product successfully listed!");
      e.currentTarget.reset();
    } catch (err) {
      console.error(err); status("Product save nahi hua. Firestore rules check karein.", true);
    } finally { button.disabled = false; }
  });
}

// SIGN UP
if (page === "signup") {
  $("#signup-form")?.addEventListener("submit", async e => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")||"").trim();
    const email = String(f.get("email")||"").trim();
    const password = String(f.get("password")||"");
    try {
      const cred = await createUserWithEmailAndPassword(auth,email,password);
      await updateProfile(cred.user,{displayName:name});
      await setDoc(doc(db,"users",cred.user.uid),{
        displayName:name,email,createdAt:serverTimestamp()
      });
      location.href = "account.html";
    } catch(err) { status(err.message, true); }
  });
  $("#google-signup")?.addEventListener("click", async () => {
    try { await signInWithPopup(auth,googleProvider); location.href="account.html"; }
    catch(err) { status(err.message,true); }
  });
}

// LOGIN
if (page === "login") {
  $("#login-form")?.addEventListener("submit", async e => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await signInWithEmailAndPassword(auth,String(f.get("email")).trim(),String(f.get("password")));
      const next = params.get("next");
      location.href = next === "sell.html" ? "sell.html" : "account.html";
    } catch(err) { status("Login nahi hua. Email/password check karein.",true); }
  });
  $("#google-login")?.addEventListener("click", async () => {
    try { await signInWithPopup(auth,googleProvider); location.href="account.html"; }
    catch(err) { status(err.message,true); }
  });
}

// ACCOUNT
async function loadAccount() {
  const box = $("#account-content");
  if (!box) return;
  if (!currentUser) {
    box.innerHTML = `<div class="empty">Please <a href="login.html"><b>sign in</b></a> to see your account.</div>`;
    return;
  }
  box.innerHTML = `<p>Signed in as <b>${safe(currentUser.email)}</b></p>
    <button id="logout-btn">Sign out</button><div class="section-head"><h2>My products</h2></div>
    <div id="my-products" class="grid"></div>`;
  $("#logout-btn").onclick = async () => { await signOut(auth); location.href="index.html"; };
  const mine = $("#my-products");
  try {
    const snap = await getDocs(query(collection(db,"products"),where("ownerUid","==",currentUser.uid)));
    const items = snap.docs.map(d=>({id:d.id,...d.data()}));
    mine.innerHTML = items.length ? items.map(p=>`
      <article class="card">
        <img class="product-image" src="${safe(/^https:\/\//i.test(p.imageUrl||"")?p.imageUrl:"https://placehold.co/600x400?text=AVENZO")}" alt="">
        <div class="card-body"><h3>${safe(p.name)}</h3><div class="price">${money(p.price,p.currency)}</div>
        <span class="pill">${safe(p.status)}</span>
        <div class="card-actions"><button data-delete="${safe(p.id)}" class="delete-product">Delete</button></div>
        </div></article>`).join("") : `<div class="empty">You have not listed any products yet.</div>`;
    $$(".delete-product").forEach(btn => btn.onclick = async () => {
      if (!confirm("Delete this product?")) return;
      try { await deleteDoc(doc(db,"products",btn.dataset.delete)); loadAccount(); }
      catch(e) { alert("Delete nahi hua. Rules check karein."); }
    });
  } catch(e) { mine.innerHTML = `<div class="empty">Account products load nahi huay.</div>`; }
}

// PRODUCT DETAILS
if (page === "product") {
  const box = $("#product-detail");
  (async()=>{
    try {
      const id = params.get("id");
      if (!id) { box.innerHTML = "Product ID missing."; return; }
      const snap = await getDoc(doc(db,"products",id));
      if (!snap.exists() || snap.data().status !== "approved") {
        box.innerHTML = `<div class="empty">Product not found.</div>`; return;
      }
      const p = snap.data();
      box.innerHTML = `<div class="panel" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:25px">
        <img src="${safe(/^https:\/\//i.test(p.imageUrl||"")?p.imageUrl:"https://placehold.co/600x400?text=AVENZO")}" style="width:100%;border-radius:12px" alt="${safe(p.name)}">
        <div><span class="pill">${safe(p.category)}</span><h1>${safe(p.name)}</h1>
        <div class="price">${money(p.price,p.currency||"USD")}</div>
        <p>${safe(p.description||"No description provided.")}</p>
        <p><b>Country:</b> ${safe(p.country||"Not specified")}</p>
        <p><b>Minimum order:</b> ${safe(p.moq||"Contact seller")}</p>
        <p><b>Seller:</b> ${safe(p.sellerName||"AVENZO seller")}</p>
        <a class="btn" href="messages.html?to=${encodeURIComponent(p.ownerUid)}&name=${encodeURIComponent(p.sellerName||"Seller")}">Message Seller</a>
        </div></div>`;
    } catch(e) { box.innerHTML = `<div class="empty">Unable to load product. Check Firestore rules.</div>`; }
  })();
}

// MESSAGES: users can message each other using their Firebase UIDs.
let stopConversations = null, stopMessages = null, activeConversation = null;
async function initMessages() {
  const box = $("#messages-content");
  if (!box) return;
  if (!currentUser) {
    box.innerHTML = `<div class="empty">Messages use karne ke liye <a href="login.html"><b>login karein</b></a>.</div>`;
    return;
  }
  box.innerHTML = `<div class="chat-layout">
    <div class="panel"><h3>Conversations</h3><div id="chat-list" class="chat-list">Loading…</div></div>
    <div class="panel chat-window"><h3 id="chat-title">Select a conversation</h3>
    <div id="chat-messages" class="chat-messages"></div>
    <form id="chat-form" class="chat-compose"><input id="chat-text" placeholder="Write a message…" required maxlength="2000"><button>Send</button></form>
    </div></div>`;
  const list = $("#chat-list");
  if (stopConversations) stopConversations();
  stopConversations = onSnapshot(query(collection(db,"conversations"),where("participants","array-contains",currentUser.uid)), async snap => {
    list.innerHTML = "";
    if (snap.empty) list.innerHTML = `<div class="muted">No messages yet. Open a product and select Message Seller.</div>`;
    snap.docs.forEach(d => {
      const c = d.data();
      const other = (c.participants||[]).find(uid=>uid!==currentUser.uid);
      const el = document.createElement("div");
      el.className = "chat-person";
      el.textContent = c.names?.[other] || other || "Conversation";
      el.onclick = () => openConversation(d.id,c,other);
      list.appendChild(el);
    });
  }, err => { list.textContent = "Conversations load nahi huay. Rules check karein."; console.error(err); });

  $("#chat-form").onsubmit = async e => {
    e.preventDefault();
    if (!activeConversation) { status("Pehle conversation select karein.",true); return; }
    const input = $("#chat-text"), message = input.value.trim();
    if (!message) return;
    input.value = "";
    try {
      await addDoc(collection(db,"conversations",activeConversation,"messages"), {
        senderUid:currentUser.uid, text:message, createdAt:serverTimestamp()
      });
      await updateDoc(doc(db,"conversations",activeConversation), {lastMessage:message,lastAt:serverTimestamp()});
    } catch(err) { status("Message send nahi hua. Rules check karein.",true); console.error(err); }
  };

  const to = params.get("to");
  if (to && to !== currentUser.uid) {
    try {
      const otherDoc = await getDoc(doc(db,"users",to));
      const otherName = otherDoc.exists() ? otherDoc.data().displayName : (params.get("name")||"Seller");
      await openOrCreateConversation(to,otherName);
    } catch(e) { console.error(e); }
  }
}
async function openOrCreateConversation(otherUid,otherName) {
  if (!currentUser || !otherUid || otherUid===currentUser.uid) return;
  const participants = [currentUser.uid,otherUid].sort();
  const id = participants.join("_");
  const ref = doc(db,"conversations",id);
  const snap = await getDoc(ref);
  const names = {};
  names[currentUser.uid] = currentUser.displayName || currentUser.email;
  names[otherUid] = otherName || "Seller";
  if (!snap.exists()) {
    await setDoc(ref,{participants,names,lastMessage:"",createdAt:serverTimestamp(),lastAt:serverTimestamp()});
  }
  await openConversation(id,{participants,names},otherUid);
}
async function openConversation(id,c,otherUid) {
  activeConversation = id;
  $("#chat-title").textContent = c.names?.[otherUid] || "Conversation";
  if (stopMessages) stopMessages();
  stopMessages = onSnapshot(query(collection(db,"conversations",id,"messages"),orderBy("createdAt","asc")), snap => {
    $("#chat-messages").innerHTML = snap.docs.map(d => {
      const m=d.data(), mine=m.senderUid===currentUser.uid;
      return `<div class="bubble ${mine?"mine":""}">${safe(m.text)}<div class="muted">${mine?"You":"Seller"}</div></div>`;
    }).join("") || `<div class="muted">No messages yet. Send the first message.</div>`;
    $("#chat-messages").scrollTop = $("#chat-messages").scrollHeight;
  }, e => { $("#chat-messages").textContent = "Messages load nahi huay. Firestore rules check karein."; console.error(e); });
}

// CATEGORIES
if (page === "categories") renderCategories();
