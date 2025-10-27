

const CONCIERGE_EMAIL = "sakis@futuregroup.gr";
const CURRENCY = "€";
const WHATSAPP_BY_ISLAND = {"lefkada": "00306974462858"};

// Categories (no images; placeholders only)
const CATEGORIES = [
  { key:"Boat Trips",    label:"Boat Trips",    classMod:"boat-trips", bg:"https://i.ibb.co/60n5tR3Q/boat-trip.jpg" },
  { key:"Boat Rentals",  label:"Boat Rentals",  classMod:"boat-rentals" },
  { key:"Car Rentals",   label:"Car Rentals",   classMod:"car-rentals" },
  { key:"Activities",    label:"Activities",    classMod:"activities" },
  { key:"Restaurants",   label:"Restaurants",   classMod:"restaurants" },
  { key:"Things to Do",  label:"Things to Do",  classMod:"things" }
];

// Items (still priced; no images)
const DB = [
  // Boat Trips
  { id:"bt-lef-yacht", title:"Full-day Yacht — Lefkada Coast", category:"Boat Trips", meta:"8h · up to 10 guests", notes:"Skipper, drinks and snacks included.", images:["https://i.ibb.co/60n5tR3Q/boat-trip.jpg"], pricing:{type:"per_group", base:1200} },
  { id:"bt-lef-sunset", title:"Ionian Sunset Catamaran", category:"Boat Trips", meta:"5h · up to 12 guests", notes:"Dinner & wine onboard.", images:["https://i.ibb.co/60n5tR3Q/boat-trip.jpg"], pricing:{type:"per_group", base:1500} },

  // Boat Rentals
  { id:"br-lef-rib", title:"Self-Drive RIB 30hp", category:"Boat Rentals", meta:"8h · up to 6 guests", notes:"No license needed.", pricing:{type:"per_group", base:260} },
  { id:"br-lef-speed", title:"Licensed Speedboat 150hp", category:"Boat Rentals", meta:"8h · up to 8 guests", notes:"License required.", pricing:{type:"per_group", base:420} },

  // Car Rentals
  { id:"cr-lef-suv", title:"Premium SUV", category:"Car Rentals", meta:"Per day · delivery to villa", notes:"Automatic, full insurance options.", pricing:{type:"per_day", base:120} },
  { id:"cr-lef-buggy", title:"Beach Buggy", category:"Car Rentals", meta:"Per day", notes:"Fun & agile for island roads.", pricing:{type:"per_day", base:80} },

  // Activities
  { id:"ac-lef-dive", title:"Discover Scuba Diving", category:"Activities", meta:"2h · small groups", notes:"Intro dive with instructor.", pricing:{type:"per_person", base:85} },
  { id:"ac-lef-atv", title:"ATV Island Adventure", category:"Activities", meta:"3h · guide & fuel", notes:"Helmets & briefing included.", pricing:{type:"per_person", base:70} },

  // Restaurants (request-only reservations, no price)
  { id:"rs-lef-seaside", title:"Restaurant 1", category:"Restaurants", meta:"Lunch/Dinner · reservation", notes:"Fresh fish daily, sunset views.", pricing:{type:"per_group", base:0} },
  { id:"rs-lef-fine", title:"Restaurant 2", category:"Restaurants", meta:"Tasting menu", notes:"Advance booking required.", pricing:{type:"per_group", base:0} },

  // Things to Do (free inspo)
  { id:"ttd-lef-sunset", title:"Random 1", category:"Things to Do", meta:"Self-guided", notes:"To Add notes here", pricing:{type:"per_group", base:0} },
  { id:"ttd-lef-hike", title:"Random 2", category:"Things to Do", meta:"2–4h", notes:"To Also add notes", pricing:{type:"per_group", base:0} }
];

// -------------------- Utilities
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
function fmt(amount){ return `${CURRENCY}${Number(amount).toLocaleString()}`; }
function highSeasonMultiplier(dateStr){
  if (!dateStr) return 1;
  const m = new Date(dateStr).getMonth();
  if ([5,6,7,8].includes(m)) return 1.25; // Jun–Sep
  if ([4,9].includes(m)) return 1.1;      // May & Oct
  return 1;
}
function computePrice(item, date, guests, days=1){
  const g = Math.max(1, Number(guests||1));
  const m = highSeasonMultiplier(date);
  const p = item.pricing || { type:"per_group", base:0 };
  let price = 0;
  if (p.type === "per_person"){
    const minG = p.minGuests ? Math.max(p.minGuests, g) : g;
    price = p.base * minG;
  } else if (p.type === "per_day") {
    const d = Math.max(1, Number(days||1));
    price = p.base * d;
  } else {
    price = p.base;
  }
  return Math.round(price * m);
}

// -------------------- Build category tiles
const tilesWrap = document.getElementById("categoryTiles");
tilesWrap.innerHTML = CATEGORIES.map(c => `
  <button class="category-tile category-tile--${c.classMod}" data-open-category="${c.key}" aria-label="${c.label}">
    ${c.bg ? `<div class=\"category-tile__bg\" style=\"background-image:url('${c.bg}')\"></div>` : `<div class=\"category-tile__placeholder\">${c.label.toUpperCase()}</div>`}
    <span class="category-tile__label">${c.label}</span>
  </button>
`).join("");

// -------------------- Category modal (thumbnail list)
const categoryModal = document.getElementById("categoryModal");
const categoryTitle = document.getElementById("categoryTitle");
const categoryGrid = document.getElementById("categoryGrid");

function openCategory(cat){
  categoryTitle.textContent = cat;
  const date = window.__preferredDate || "";
  const guests = window.__preferredGuests || 2;
  const list = DB.filter(x => x.category === cat);
  categoryGrid.innerHTML = list.map(item => {
    const price = computePrice(item, date, guests, 1);
    const hasPrice = (item.pricing && item.pricing.base > 0);
    const priceChip = hasPrice ? `<span class="price-chip">${fmt(price)}</span>` : `<span class="price-chip" style="opacity:.6">${fmt(0)}</span>`;
    const mod = CATEGORIES.find(c => c.key === item.category)?.classMod || "generic";
    return `
      <div class="category-item category-item--${mod}" data-id="${item.id}">
        <div class="category-item__media">${(item.images && item.images[0]) ? `<img src="${item.images[0]}" alt="${item.title}" class="category-item__img">` : `IMAGE`}</div>
        <div class="category-item__body">
          <div class="category-item__row">
            <strong class="category-item__title">${item.title}</strong>
            ${priceChip}
          </div>
          <div class="category-item__meta">${item.meta}</div>
          <div class="category-item__row">
            <button class="btn" data-details data-id="${item.id}">Details</button>
            <button class="btn btn--ghost" data-add data-id="${item.id}">Add</button>
          </div>
        </div>
      </div>
    `;
  }).join("");
  categoryModal.showModal();
}
function closeCategory(){ categoryModal.close(); }

document.addEventListener("click", (e) => {
  const catBtn = e.target.closest("[data-open-category]");
  if (catBtn){ openCategory(catBtn.dataset.openCategory); }
  if (e.target.matches("[data-close-category]")) closeCategory();
});

// -------------------- Details modal (Add requires date+guests)
const detailsModal = document.getElementById("detailsModal");
const detailsTitle = document.getElementById("detailsTitle");
const detailsMeta = document.getElementById("detailsMeta");
const detailsNotes = document.getElementById("detailsNotes");
const detailsImage = document.getElementById("detailsImage");
const detailsDate = document.getElementById("detailsDate");
const detailsGuests = document.getElementById("detailsGuests");
const detailsPrice = document.getElementById("detailsPrice");
const addToListBtn = document.getElementById("addToListBtn");
let currentItem = null;
const carExtras = document.getElementById("carExtras");
const detailsDays = document.getElementById("detailsDays");
const detailsLuggage = document.getElementById("detailsLuggage");

function openDetails(item){
  currentItem = item;
  detailsTitle.textContent = item.title;
  detailsMeta.textContent = item.meta;
  detailsNotes.textContent = item.notes;
  detailsDate.value = "";
  detailsGuests.value = 2;
  if (detailsImage) { detailsImage.src = (item.images && item.images[0]) ? item.images[0] : ""; }
  // Car rentals: show extras
  if (item.category === "Car Rentals") {
    carExtras.style.display = "";
    detailsDays.value = 1;
    detailsLuggage.value = 2;
  } else {
    carExtras.style.display = "none";
  }
  detailsPrice.textContent = fmt( computePrice(item, "", 2, (item.category === "Car Rentals" ? Number(detailsDays.value||1) : 1) ) );
  detailsModal.showModal();
}
function closeDetails(){ detailsModal.close(); }
function updateDetailsPrice(){
  if (!currentItem) return;
  const days = currentItem.category === "Car Rentals" ? Number(detailsDays.value||1) : 1;
  const price = computePrice(currentItem, detailsDate.value, detailsGuests.value, days);
  detailsPrice.textContent = fmt(price);
}

document.addEventListener("click", (e) => {
  if (e.target.matches("[data-close-details]")) closeDetails();

  const openDet = e.target.closest("[data-details]");
  if (openDet){
    const id = openDet.dataset.id;
    const item = DB.find(x => x.id === id);
    if (item) openDetails(item);
  }

  // "Add" from category list => open details (require date+guests)
  const addBtn = e.target.closest("[data-add]");
  if (addBtn){
    const id = addBtn.dataset.id;
    const item = DB.find(x => x.id === id);
    if (item) openDetails(item);
  }
});

detailsDate.addEventListener("change", updateDetailsPrice);
detailsGuests.addEventListener("input", updateDetailsPrice);
if (document.getElementById("detailsDays")) document.getElementById("detailsDays").addEventListener("input", updateDetailsPrice);

addToListBtn.addEventListener("click", () => {
  const date = detailsDate.value;
  const guests = Number(detailsGuests.value || 0);
  const isCar = currentItem && currentItem.category === "Car Rentals";
  const days = isCar ? Number(detailsDays.value || 0) : 1;
  const luggage = isCar ? Number(detailsLuggage.value || 0) : undefined;
  if (!date){
    showToast("Please select a date.");
    detailsDate.focus();
    return;
  }
  if (!guests || guests < 1){
    showToast("Please enter number of guests.");
    detailsGuests.focus();
    return;
  }
  if (isCar && (!days || days < 1)){
    showToast("Please enter rental days.");
    detailsDays.focus();
    return;
  }
  addToCart(currentItem, date, guests, { days, luggage });
  closeDetails();
  showToast("Added to list.");
});

// -------------------- Cart (My List) + Send via Email/WhatsApp
function getCart(){ return JSON.parse(localStorage.getItem("wog_cart") || "[]"); }
function setCart(arr){ localStorage.setItem("wog_cart", JSON.stringify(arr)); }
function addToCart(item, date, guests, extras={}){
  const days = item.category === "Car Rentals" ? Math.max(1, Number(extras.days||1)) : 1;
  const unit = computePrice(item, date, guests, days);
  const entry = { id:item.id, title:item.title, category:item.category, date, guests, days, luggage: extras.luggage, unitPrice:unit, totalPrice:unit };
  const cart = getCart();
  cart.unshift(entry);
  setCart(cart);
  renderCart();
}
function removeFromCart(idx){
  const cart = getCart();
  cart.splice(idx,1);
  setCart(cart);
  renderCart();
}
function cartTotal(){ return getCart().reduce((sum, x) => sum + Number(x.totalPrice || 0), 0); }
function renderCart(){
  const tbody = document.getElementById("cartBody");
  const rows = getCart().map((x, i) => `
    <tr>
      <td>${x.title}</td>
      <td class="hide-sm">${x.date}</td>
      <td class="hide-sm">${x.guests}</td>
      <td>${fmt(x.totalPrice)}</td>
      <td><button class="btn btn--ghost" data-remove="${i}">✕</button></td>
    </tr>
  `).join("");
  tbody.innerHTML = rows || `<tr><td colspan="5" style="color:#6b6b6b">List is empty.</td></tr>`;
  document.getElementById("cartTotal").textContent = fmt(cartTotal());
}
renderCart();

document.addEventListener("click", (e) => {
  const rm = e.target.closest("[data-remove]");
  if (rm){ removeFromCart(Number(rm.dataset.remove)); }
});

// -------------------- Request modal + send
const sendEmailBtn = document.getElementById("sendEmailBtn");
const sendWhatsAppBtn = document.getElementById("sendWhatsAppBtn");
const requestModal = document.getElementById("requestModal");
const requestForm = document.getElementById("requestForm");
const requestItems = document.getElementById("requestItems");

function openRequestModal(){
  const cart = getCart();
  if (!cart.length){ showToast("Your list is empty."); return; }
  requestItems.innerHTML = cart.map(x => `• ${x.title} (${x.category}) — ${x.date} — ${x.guests} guests${x.category==="Car Rentals" ? ` — ${x.days} day(s) — ${x.luggage ?? 0} luggage` : ""} — ${fmt(x.totalPrice)}`).join("<br>");
  requestModal.showModal();
}

sendEmailBtn.addEventListener("click", () => { openRequestModal(); requestForm.dataset.method="email"; });
sendWhatsAppBtn.addEventListener("click", () => { openRequestModal(); requestForm.dataset.method="whatsapp"; });

document.addEventListener("click", (e) => { if (e.target.matches("[data-close]")) requestModal.close(); });

requestForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const cart = getCart();
  if (!cart.length){ requestModal.close(); return; }
  const fd = new FormData(requestForm);
  const cc = (document.getElementById("countryCode")?.value || "").trim();
const pn = (document.getElementById("phoneNumber")?.value || "").trim();
const payload = {
    villa: fd.get("villa"),
    location: "Lefkada",
    name: fd.get("name"),
    email: fd.get("email"),
    phone: [cc, pn].filter(Boolean).join(" "),
    notes: fd.get("notes")
  };
  const method = requestForm.dataset.method || "email";

  const itemsText = cart.map(x => `• ${x.title} (${x.category}) — ${x.date} — ${x.guests} guests${x.category==="Car Rentals" ? ` — ${x.days} day(s) — ${x.luggage ?? 0} luggage` : ""} — ${fmt(x.totalPrice)}`).join("\n");
  const total = fmt(cartTotal());
  const bodyText = `Whats On Greece — Request\n\nVilla: ${payload.villa}\nLocation: ${payload.location}\nGuest: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone || "-"}\nNotes: ${payload.notes || "-"}\n\nItems:\n${itemsText}\n\nTotal: ${total}\n`;

  if (method === "whatsapp"){
    const islandKey = (payload.location || "lefkada").toLowerCase();
const phone = WHATSAPP_BY_ISLAND[islandKey] || WHATSAPP_BY_ISLAND["lefkada"] || "";
    const waText = encodeURIComponent(bodyText);
    window.open(`https://wa.me/${phone.replace(/\D/g,'')}?text=${waText}`, "_blank");
  } else {
    const subject = encodeURIComponent(`Request — ${payload.villa} (${payload.location}) — ${total}`);
    const body = encodeURIComponent(bodyText);
    window.location.href = `mailto:concierge@whatsongreece.com?subject=${subject}&body=${body}`;
  }

  navigator.clipboard?.writeText(bodyText).catch(()=>{});
  requestModal.close();
  showToast("Request prepared.");
});

// -------------------- Toast
const toast = document.getElementById("toast");
function showToast(msg){
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

// Boot
document.getElementById("year").textContent = new Date().getFullYear();
const _ce = document.getElementById("conciergeEmail"); if (_ce) { _ce.href = `mailto:${CONCIERGE_EMAIL}`; }
