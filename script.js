"use strict";
// Sample prices in Rs per quintal. Replace with live Agmarknet data later.
const CROPS = [
  { n: "Wheat", msp: 2425, mandi: 2500, retail: 3300 },
  { n: "Paddy (Rice)", msp: 2369, mandi: 2450, retail: 4200 },
  { n: "Soybean", msp: 4892, mandi: 4700, retail: 6500 },
  { n: "Tur (Arhar)", msp: 7550, mandi: 7400, retail: 11000 },
  { n: "Tomato", msp: 0, mandi: 1800, retail: 4000 },
  { n: "Onion", msp: 0, mandi: 1500, retail: 3200 }
];
// How the gap between farm price and retail price is split (assumption for the demo).
const CHAIN = [
  { k: "Farmer", c: "#2b6a3d" },
  { k: "Transport", c: "#6b7f9a" },
  { k: "Mandi commission", c: "#8a5a3c" },
  { k: "Wholesaler", c: "#b3402f" },
  { k: "Retailer", c: "#7a4a8a" }
];
const SPLIT = [0.12, 0.18, 0.30, 0.40];

const $ = (id) => document.getElementById(id);
const rs = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const crop = (name) => CROPS.find((c) => c.n === name);

function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v || fallback; } catch (e) { return fallback; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage blocked: app still works this session */ }
}
// Small deterministic hash (works everywhere, also when opened as a local file).
function hash(str) {
  let a = 0x811c9dc5, b = 0x01000193;
  for (let i = 0; i < str.length; i++) {
    a = Math.imul(a ^ str.charCodeAt(i), 0x01000193) >>> 0;
    b = Math.imul(b + str.charCodeAt(i), 0x85ebca6b) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}
const entryHash = (e) => hash([e.prev, e.farmer, e.buyer, e.crop, e.qty, e.price].join("|"));

let listings = load("ks_listings", [
  { id: 1, farmer: "Ramesh Patil", village: "Baramati", crop: "Onion", qty: 40, ask: 1650 },
  { id: 2, farmer: "Sunita Jadhav", village: "Junnar", crop: "Tomato", qty: 15, ask: 1500 }
]);
let ledger = load("ks_ledger", []);
if (!ledger.length) {
  const e = { id: 1, farmer: "Ganesh More", buyer: "Pune Fresh Co-op", crop: "Wheat", qty: 25, price: 2550, prev: "start" };
  e.hash = entryHash(e);
  ledger = [e];
}

function fillSelect(sel) {
  CROPS.forEach((c) => sel.add(new Option(c.n, c.n)));
}

function renderPrices() {
  const body = document.querySelector("#priceTable tbody");
  body.innerHTML = "";
  CROPS.forEach((c) => {
    const tr = body.insertRow();
    [c.n, c.msp ? rs(c.msp) : "None", rs(c.mandi), rs(c.retail), Math.round((c.mandi / c.retail) * 100) + "%"]
      .forEach((t) => (tr.insertCell().textContent = t));
  });
}

function renderCalc() {
  const c = crop($("cCrop").value);
  const price = parseFloat($("cPrice").value);
  const qty = parseFloat($("cQty").value);
  if (!c || !(price > 0) || !(qty > 0)) {
    $("cOut").innerHTML = '<p class="bad">Enter a quantity and the price you get per quintal.</p>';
    return;
  }
  const gap = Math.max(c.retail - price, 0);
  const parts = [price, ...SPLIT.map((s) => gap * s)];
  const total = parts.reduce((a, b) => a + b, 0);
  const bar = parts.map((p, i) =>
    `<span style="flex:${p};background:${CHAIN[i].c}" title="${CHAIN[i].k}: ${rs(p)}">${p / total > 0.09 ? Math.round((p / total) * 100) + "%" : ""}</span>`).join("");
  const legend = parts.map((p, i) =>
    `<span><i style="background:${CHAIN[i].c}"></i>${CHAIN[i].k}: ${rs(p)}</span>`).join("");
  const direct = c.mandi * 1.1;
  let msg = `<p>The buyer pays about <b>${rs(total)}</b> per quintal. You keep <b>${Math.round((price / total) * 100)}%</b>.</p>`;
  if (c.msp && price < c.msp) msg += `<p class="bad">This is below the MSP of ${rs(c.msp)}. You should not sell for less.</p>`;
  msg += `<p>If you sell direct at ${rs(direct)} per quintal, you earn ${rs((direct - price) * qty)} more on ${qty} quintals.</p>`;
  $("cOut").innerHTML = `<div class="bar" role="img" aria-label="Price split">${bar}</div><div class="legend">${legend}</div>${msg}`;
}

function badge(l) {
  const c = crop(l.crop);
  const floor = Math.max(c.mandi * 0.95, c.msp);
  if (l.ask < floor) return ["low", "Below market"];
  if (l.ask > c.mandi * 1.2) return ["high", "Above market"];
  return ["fair", "Fair price"];
}

function renderListings() {
  const box = $("lList");
  box.innerHTML = "";
  if (!listings.length) { box.textContent = "No listings yet. Add the first one above."; return; }
  listings.forEach((l) => {
    const [cls, label] = badge(l);
    const card = document.createElement("div");
    card.className = "card";
    const h = document.createElement("h3");
    h.textContent = `${l.crop} · ${l.qty} quintals`;
    const p = document.createElement("p");
    p.textContent = `${l.farmer}, ${l.village}. Asking ${rs(l.ask)} per quintal. Mandi today: ${rs(crop(l.crop).mandi)}.`;
    const b = document.createElement("span");
    b.className = "badge " + cls;
    b.textContent = label;
    const f = document.createElement("form");
    f.className = "deal";
    f.innerHTML = '<input placeholder="Buyer name" required maxlength="40"><input type="number" min="1" placeholder="Price ₹" required><button>Record deal</button>';
    f.onsubmit = (ev) => {
      ev.preventDefault();
      const [buyer, price] = f.querySelectorAll("input");
      addDeal(l, buyer.value.trim(), parseFloat(price.value));
    };
    card.append(h, p, b, f);
    box.append(card);
  });
}

function addDeal(l, buyer, price) {
  const e = { id: ledger.length + 1, farmer: l.farmer, buyer, crop: l.crop, qty: l.qty, price, prev: ledger[ledger.length - 1].hash };
  e.hash = entryHash(e);
  ledger.push(e);
  listings = listings.filter((x) => x.id !== l.id);
  save("ks_ledger", ledger);
  save("ks_listings", listings);
  renderListings();
  renderLedger();
  $("ledger").scrollIntoView({ behavior: "smooth" });
}

function renderLedger() {
  const body = document.querySelector("#lgTable tbody");
  body.innerHTML = "";
  ledger.forEach((e) => {
    const tr = body.insertRow();
    [e.id, e.farmer, e.buyer, e.crop, e.qty + " q", rs(e.price), e.hash.slice(0, 10) + "…"]
      .forEach((t, i) => { const td = tr.insertCell(); td.textContent = t; if (i === 6) td.className = "hash"; });
  });
}

function verifyLedger() {
  let prev = "start";
  for (const e of ledger) {
    if (e.prev !== prev || entryHash(e) !== e.hash) {
      $("vOut").innerHTML = `<span class="bad">Record #${e.id} was changed. The chain is broken.</span>`;
      return;
    }
    prev = e.hash;
  }
  $("vOut").innerHTML = `<span class="ok">All ${ledger.length} records match. Nothing was edited.</span>`;
}

fillSelect($("cCrop"));
fillSelect($("lCrop"));
$("cGo").onclick = renderCalc;
$("cPrice").value = CROPS[0].mandi;
$("lForm").onsubmit = (ev) => {
  ev.preventDefault();
  listings.push({
    id: Date.now(), farmer: $("lName").value.trim(), village: $("lVillage").value.trim(),
    crop: $("lCrop").value, qty: parseFloat($("lQty").value), ask: parseFloat($("lAsk").value)
  });
  save("ks_listings", listings);
  ev.target.reset();
  renderListings();
};
$("verify").onclick = verifyLedger;
renderPrices();
renderCalc();
renderListings();
renderLedger();
