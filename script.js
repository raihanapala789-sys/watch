const WATCHES = [
  {
    id: "atelier-38",
    name: "Atelier 38",
    category: "dress",
    subtitle: "Ivory dial · Cognac leather",
    price: 1280,
    image: "assets/watch-atelier.jpg",
    description:
      "A slim dress watch anchored by a warm ivory dial, small seconds subdial, and hand-stitched Italian cognac calfskin.",
    straps: [
      { label: "Cognac Leather", delta: 0 },
      { label: "Espresso Leather", delta: 0 },
      { label: "Brushed Steel", delta: 140 },
    ],
    specs: {
      Case: "38 mm · 316L Steel",
      Movement: "Sellita SW261 Automatic",
      Crystal: "Domed Sapphire",
      Water: "5 ATM (50 m)",
      Thickness: "9.1 mm",
      Reserve: "42 Hours",
    },
  },
  {
    id: "meridian-40",
    name: "Meridian 40",
    category: "steel",
    subtitle: "Slate-blue dial · Brushed steel",
    price: 1540,
    image: "assets/watch-meridian.jpg",
    description:
      "Engineered for everyday versatility. A muted slate-blue dial pairs with a tapered integrated bracelet and subtle date aperture.",
    straps: [
      { label: "Brushed Steel", delta: 0 },
      { label: "Charcoal Leather", delta: -120 },
      { label: "Navy Canvas", delta: -150 },
    ],
    specs: {
      Case: "40 mm · 316L Steel",
      Movement: "Sellita SW200-1 Automatic",
      Crystal: "Flat AR Sapphire",
      Water: "10 ATM (100 m)",
      Thickness: "10.2 mm",
      Reserve: "42 Hours",
    },
  },
  {
    id: "nocturne-39",
    name: "Nocturne 39",
    category: "dark",
    subtitle: "Obsidian dial · Black calfskin",
    price: 1390,
    image: "assets/watch-nocturne.jpg",
    description:
      "Low-light elegance stripped to essentials: a matte obsidian dial warmed by champagne-gold baton hands and markers.",
    straps: [
      { label: "Black Calfskin", delta: 0 },
      { label: "Sand Suede", delta: 0 },
      { label: "Brushed Steel", delta: 140 },
    ],
    specs: {
      Case: "39 mm · 316L Steel",
      Movement: "Sellita SW200-1 Automatic",
      Crystal: "Domed Sapphire",
      Water: "5 ATM (50 m)",
      Thickness: "9.4 mm",
      Reserve: "42 Hours",
    },
  },
];

// State
let activeFilter = "all";
let bag = JSON.parse(localStorage.getItem("maren_bag") || "[]");
let selectedWatch = null;
let selectedStrap = null;

// Elements
const siteHeader = document.getElementById("siteHeader");
const navLinks = document.getElementById("navLinks");
const menuToggle = document.getElementById("menuToggle");
const watchGrid = document.getElementById("watchGrid");
const filterTabs = document.querySelectorAll(".filter-tab");

const modalBackdrop = document.getElementById("productModalBackdrop");
const modalContent = document.getElementById("modalContent");
const closeModalBtn = document.getElementById("closeModalBtn");

const bagDrawer = document.getElementById("bagDrawer");
const bagBackdrop = document.getElementById("bagBackdrop");
const bagItemsEl = document.getElementById("bagItems");
const bagFooter = document.getElementById("bagFooter");
const bagSubtotal = document.getElementById("bagSubtotal");
const bagCount = document.getElementById("bagCount");
const openBagBtn = document.getElementById("openBagBtn");
const closeBagBtn = document.getElementById("closeBagBtn");
const checkoutBtn = document.getElementById("checkoutBtn");

const newsletterForm = document.getElementById("newsletterForm");
const newsletterEmail = document.getElementById("newsletterEmail");
const newsletterFeedback = document.getElementById("newsletterFeedback");
const toastEl = document.getElementById("toast");

let toastTimer = null;

function formatPrice(amount) {
  return "$" + amount.toLocaleString("en-US");
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

// Header scroll effect
function updateHeader() {
  siteHeader.classList.toggle("scrolled", window.scrollY > 40);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Mobile menu
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  siteHeader.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    siteHeader.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Render Collection
function renderWatches() {
  const filtered =
    activeFilter === "all"
      ? WATCHES
      : WATCHES.filter((watch) => watch.category === activeFilter);

  watchGrid.innerHTML = filtered
    .map(
      (watch) => `
      <article class="watch-card">
        <div class="watch-image" data-open="${watch.id}">
          <img src="${watch.image}" alt="${watch.name} — ${watch.subtitle}" loading="lazy" />
          <button class="quick-add-btn" data-quick-add="${watch.id}" type="button">+ Add to Bag</button>
        </div>
        <div class="watch-meta">
          <h3 class="watch-name" data-open="${watch.id}">${watch.name}</h3>
          <span class="watch-price">${formatPrice(watch.price)}</span>
        </div>
        <p class="watch-desc">${watch.subtitle}</p>
      </article>
    `
    )
    .join("");
}

watchGrid.addEventListener("click", (event) => {
  const quickAdd = event.target.closest("[data-quick-add]");
  if (quickAdd) {
    event.stopPropagation();
    const watch = WATCHES.find((w) => w.id === quickAdd.dataset.quickAdd);
    if (watch) addToBag(watch, watch.straps[0]);
    return;
  }

  const opener = event.target.closest("[data-open]");
  if (opener) {
    const watch = WATCHES.find((w) => w.id === opener.dataset.open);
    if (watch) openModal(watch);
  }
});

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeFilter = tab.dataset.filter;
    filterTabs.forEach((t) => {
      const isSelected = t === tab;
      t.classList.toggle("active", isSelected);
      t.setAttribute("aria-selected", String(isSelected));
    });
    renderWatches();
  });
});

// Product Modal
function openModal(watch) {
  selectedWatch = watch;
  selectedStrap = watch.straps[0];
  renderModalContent();
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
}

function renderModalContent() {
  if (!selectedWatch) return;
  const currentPrice = selectedWatch.price + selectedStrap.delta;
  const specItems = Object.entries(selectedWatch.specs)
    .map(
      ([label, value]) => `
        <div class="spec-item">
          <span>${label}</span>
          <strong>${value}</strong>
        </div>
      `
    )
    .join("");

  const strapButtons = selectedWatch.straps
    .map(
      (strap) => `
        <button
          type="button"
          class="strap-btn ${strap.label === selectedStrap.label ? "active" : ""}"
          data-strap="${strap.label}"
        >
          ${strap.label}${strap.delta !== 0 ? ` (${strap.delta > 0 ? "+" : "-"}${formatPrice(Math.abs(strap.delta))})` : ""}
        </button>
      `
    )
    .join("");

  modalContent.innerHTML = `
    <div class="modal-image">
      <img src="${selectedWatch.image}" alt="${selectedWatch.name}" />
    </div>
    <div class="modal-body">
      <p class="eyebrow">Swiss Automatic</p>
      <h2 class="modal-title" id="modalTitle">${selectedWatch.name}</h2>
      <p class="modal-price">${formatPrice(currentPrice)}</p>
      <p class="modal-desc">${selectedWatch.description}</p>

      <div class="strap-group">
        <span class="strap-label">Strap</span>
        <div class="strap-options">${strapButtons}</div>
      </div>

      <div class="spec-list">${specItems}</div>

      <button type="button" class="btn btn-dark btn-full" id="modalAddBtn">
        Add to Bag &mdash; ${formatPrice(currentPrice)}
      </button>
    </div>
  `;

  modalContent.querySelectorAll("[data-strap]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedStrap = selectedWatch.straps.find((s) => s.label === btn.dataset.strap);
      renderModalContent();
    });
  });

  document.getElementById("modalAddBtn").addEventListener("click", () => {
    addToBag(selectedWatch, selectedStrap);
    closeModal();
    openBag();
  });
}

closeModalBtn.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});

// Shopping Bag
function saveBag() {
  localStorage.setItem("maren_bag", JSON.stringify(bag));
  renderBag();
}

function addToBag(watch, strap) {
  const key = `${watch.id}__${strap.label}`;
  const existing = bag.find((item) => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    bag.push({
      key,
      id: watch.id,
      name: watch.name,
      strap: strap.label,
      price: watch.price + strap.delta,
      image: watch.image,
      qty: 1,
    });
  }
  saveBag();
  showToast(`Added ${watch.name} (${strap.label}) to your bag`);
}

function renderBag() {
  const totalItems = bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  bagCount.textContent = totalItems;
  bagSubtotal.textContent = formatPrice(subtotal);

  if (bag.length === 0) {
    bagItemsEl.innerHTML = `<p class="bag-empty">Your bag is currently empty.</p>`;
    bagFooter.style.display = "none";
    return;
  }

  bagFooter.style.display = "block";
  bagItemsEl.innerHTML = bag
    .map(
      (item) => `
      <div class="bag-item">
        <img class="bag-item-img" src="${item.image}" alt="${item.name}" />
        <div>
          <div class="bag-item-top">
            <span class="bag-item-name">${item.name}</span>
            <span>${formatPrice(item.price * item.qty)}</span>
          </div>
          <p class="bag-item-strap">${item.strap}</p>
          <div class="bag-item-controls">
            <div class="qty-control">
              <button type="button" data-qty-delta="-1" data-key="${item.key}" aria-label="Decrease quantity">&minus;</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-delta="1" data-key="${item.key}" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="remove-btn" data-remove="${item.key}">Remove</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

bagItemsEl.addEventListener("click", (event) => {
  const deltaBtn = event.target.closest("[data-qty-delta]");
  if (deltaBtn) {
    const item = bag.find((entry) => entry.key === deltaBtn.dataset.key);
    if (!item) return;
    item.qty += Number(deltaBtn.dataset.qtyDelta);
    if (item.qty <= 0) {
      bag = bag.filter((entry) => entry.key !== item.key);
    }
    saveBag();
    return;
  }

  const removeBtn = event.target.closest("[data-remove]");
  if (removeBtn) {
    bag = bag.filter((entry) => entry.key !== removeBtn.dataset.remove);
    saveBag();
  }
});

function openBag() {
  bagBackdrop.hidden = false;
  bagDrawer.classList.add("open");
  bagDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeBag() {
  bagDrawer.classList.remove("open");
  bagDrawer.setAttribute("aria-hidden", "true");
  bagBackdrop.hidden = true;
  document.body.style.overflow = "";
}

openBagBtn.addEventListener("click", openBag);
closeBagBtn.addEventListener("click", closeBag);
bagBackdrop.addEventListener("click", closeBag);

checkoutBtn.addEventListener("click", () => {
  bag = [];
  saveBag();
  closeBag();
  showToast("Thank you — this is a demo checkout.");
});

// Close overlays on Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!modalBackdrop.hidden) closeModal();
    if (bagDrawer.classList.contains("open")) closeBag();
  }
});

// Newsletter
newsletterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = newsletterEmail.value.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    newsletterFeedback.textContent = "Please enter a valid email address.";
    return;
  }
  newsletterFeedback.textContent = "You are on the list. Thank you for subscribing.";
  newsletterForm.reset();
});

// Scroll Reveal
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Init
renderWatches();
renderBag();
