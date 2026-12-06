"use strict";

document.documentElement.classList.add("js");
const toggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#primary-nav");
toggle.hidden = false;
function setNavigation(open) {
  navigation.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}
toggle.addEventListener("click", () => setNavigation(!navigation.classList.contains("open")));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    setNavigation(false);
    toggle.focus();
  }
});
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function plain(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").trim();
}

function initializeMenu() {
  const search = document.querySelector("#dish-search");
  const categoryLinks = Array.from(document.querySelectorAll("[data-category]"));
  const select = document.querySelector("#mobile-category");
  const groups = Array.from(document.querySelectorAll("[data-group]"));
  const status = document.querySelector("#result-count");
  const empty = document.querySelector("#no-results");
  const menu = new Map();
  let category = "pho";
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const price = (cents) => money.format(cents / 100);
  for (const group of groups) {
    for (const row of group.querySelectorAll(".dish")) {
      const options = row.querySelector("select");
      const fixed = row.querySelector(".menu-price");
      const sizes = new Map(
        options
          ? Array.from(options.options, (o) => [o.value, Number(o.dataset.cents)])
          : [[fixed.dataset.size, Number(fixed.dataset.cents)]],
      );
      const entry = { name: row.dataset.name, sizes, row };
      menu.set(row.dataset.item, entry);
      row.dataset.normalized = plain(
        row.dataset.search + " " + group.querySelector("h2").textContent,
      );
      const add = row.querySelector(".add");
      add.hidden = false;
      add.addEventListener("click", () => {
        const size = options ? options.value : fixed.dataset.size;
        adjust(row.dataset.item, size, 1);
        document.querySelector("#bag-status").textContent =
          entry.name + " added. " + bagCount.textContent + " items in your demo bag.";
        add.textContent = "Added";
        clearTimeout(add.feedbackTimer);
        add.feedbackTimer = setTimeout(() => {
          add.textContent = "+ Add";
        }, 850);
      });
    }
  }
  function applyFilters() {
    const terms = plain(search.value).split(/\s+/).filter(Boolean);
    let total = 0;
    for (const group of groups) {
      let count = 0;
      const allowed = category === "all" || category === group.dataset.group;
      for (const row of group.querySelectorAll(".dish")) {
        const visible = allowed && terms.every((term) => row.dataset.normalized.includes(term));
        row.hidden = !visible;
        if (visible) count++;
      }
      group.hidden = count === 0;
      total += count;
    }
    for (const link of categoryLinks) {
      if (link.dataset.category === category) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    select.value = category;
    status.textContent = total + (total === 1 ? " matching item" : " matching items");
    empty.hidden = total !== 0;
  }
  function writeFilters(push = false) {
    const url = new URL(location.href);
    url.hash = "";

    url.searchParams.set("category", category);
    if (search.value.trim()) url.searchParams.set("q", search.value.trim());
    else url.searchParams.delete("q");
    history[push ? "pushState" : "replaceState"]({}, "", url);
    applyFilters();
  }
  function readFilters() {
    const params = new URLSearchParams(location.search);
    search.value = params.get("q") || "";
    category = params.get("category") || (search.value ? "all" : "pho");
    if (!categoryLinks.some((link) => link.dataset.category === category)) category = "all";
    applyFilters();
  }
  function pickCategory(id) {
    category = id;
    writeFilters(true);
  }
  for (const link of categoryLinks) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      pickCategory(link.dataset.category);
    });
  }
  select.addEventListener("change", () => pickCategory(select.value));
  search.addEventListener("input", () => {
    category = "all";
    writeFilters();
  });
  document.querySelector("#reset-search").addEventListener("click", () => {
    search.value = "";
    pickCategory("all");
    search.focus();
  });
  window.addEventListener("popstate", readFilters);
  document.querySelector(".menu-toolbar").hidden = false;
  readFilters();

  // A bag contains only a menu ID, size and quantity. Prices always come from the menu.
  const storageKey = "pho-real-demo-bag-v1";
  const bag = new Map();
  const bagCount = document.querySelector("#bag-count");
  const bagDialog = document.querySelector("#bag");
  const bagContent = document.querySelector("#bag-content");
  const bagButton = document.querySelector("#show-bag");
  const keyFor = (id, size) => JSON.stringify([id, size]);
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
    if (Array.isArray(stored)) {
      for (const line of stored) {
        if (
          line &&
          menu.get(line.id)?.sizes.has(line.size) &&
          Number.isInteger(line.qty) &&
          line.qty > 0 &&
          line.qty <= 99
        ) {
          bag.set(keyFor(line.id, line.size), { id: line.id, size: line.size, qty: line.qty });
        }
      }
    }
  } catch {
    /* The demonstration also works in memory when storage is unavailable. */
  }
  function updateBag() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(Array.from(bag.values())));
    } catch {
      /* In-memory fallback. */
    }
    bagCount.textContent = String(
      Array.from(bag.values()).reduce((sum, line) => sum + line.qty, 0),
    );
  }
  function adjust(id, size, delta) {
    const key = keyFor(id, size);
    const qty = Math.max(0, Math.min(99, (bag.get(key)?.qty || 0) + delta));
    if (qty) bag.set(key, { id, size, qty });
    else bag.delete(key);
    updateBag();
  }
  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function action(label, className, fn, aria) {
    const button = element("button", label, className);
    button.type = "button";
    if (aria) button.setAttribute("aria-label", aria);
    button.addEventListener("click", fn);
    return button;
  }
  function renderBag() {
    bagContent.replaceChildren();
    if (!bag.size) {
      bagContent.append(
        element("p", "Your bag is empty. Pick a dish and use + Add to start."),
        action("Browse the menu", "btn green", () => {
          bagDialog.close();
          search.focus();
        }),
      );
      return;
    }
    let subtotal = 0;
    for (const line of bag.values()) {
      const item = menu.get(line.id);
      const cents = item.sizes.get(line.size);
      const amount = cents * line.qty;
      subtotal += amount;
      const row = element("div", "", "bag-row");
      const actions = element("div", "", "bag-actions");
      const id = keyFor(line.id, line.size);
      function change(delta, which) {
        adjust(line.id, line.size, delta);
        renderBag();
        const remaining = Array.from(bagContent.querySelectorAll("[data-key]")).find(
          (node) => node.dataset.key === id,
        );
        (
          remaining?.querySelector('[data-control="' + which + '"]:enabled') ||
          bagContent.querySelector("button") ||
          bagDialog.querySelector(".close-dialog")
        ).focus();
      }
      row.dataset.key = id;
      const minus = action("−", "qty", () => change(-1, "minus"), "Decrease " + item.name);
      minus.dataset.control = "minus";
      const plus = action("+", "qty", () => change(1, "plus"), "Increase " + item.name);
      plus.dataset.control = "plus";
      plus.disabled = line.qty >= 99;
      actions.append(
        minus,
        element("span", String(line.qty)),
        plus,
        action("Remove", "remove", () => change(-line.qty, "minus"), "Remove " + item.name),
      );
      row.append(
        element("h3", item.name),
        element("p", line.size + " · " + price(cents) + " each · " + price(amount)),
        actions,
      );
      bagContent.append(row);
    }
    const total = element("div", "", "total-row");
    total.append(element("span", "Demo subtotal"), element("strong", price(subtotal)));
    bagContent.append(
      total,
      action("Finish demo order", "btn green", () => {
        bag.clear();
        updateBag();
        const confirmation = element("h3", "Demo complete");
        confirmation.tabIndex = -1;
        bagContent.replaceChildren(
          confirmation,
          element(
            "p",
            "Your practice total was " +
              price(subtotal) +
              ". No order was sent or payment collected.",
          ),
          action("Back to the menu", "btn green", () => {
            bagDialog.close();
            search.focus();
          }),
        );
        confirmation.focus();
      }),
    );
  }
  function openBag() {
    renderBag();
    bagDialog.showModal();
  }
  updateBag();
  bagButton.addEventListener("click", openBag);
  if (new URLSearchParams(location.search).get("order") === "1") {
    document.querySelector(".inner-hero h1").innerHTML = "Order <em>online</em>";
    document.querySelector(".inner-hero p:last-child").textContent =
      "Choose your dishes below, then open the demo bag to review your order.";
    document.title = "Order Online | Phở Real";
  }
}

function initializeGallery() {
  const filters = Array.from(document.querySelectorAll(".filter"));
  const photos = Array.from(document.querySelectorAll(".gallery-photo"));
  const lightbox = document.querySelector("#lightbox");
  const currentPhoto = document.querySelector("#big-photo");
  let visible = photos.slice();
  let index = 0;
  function show(offset) {
    index = (index + offset + visible.length) % visible.length;
    const link = visible[index];
    currentPhoto.src = link.href;
    currentPhoto.alt = link.querySelector("img").alt;
    document.querySelector("#light-caption").textContent =
      link.dataset.title + " · " + (index + 1) + " of " + visible.length;
  }
  for (const button of filters) {
    button.addEventListener("click", () => {
      const key = button.dataset.filter;
      for (const option of filters) option.setAttribute("aria-pressed", String(option === button));
      visible = photos.filter(
        (link) => key === "all" || link.closest("figure").dataset.kind === key,
      );
      for (const link of photos) link.closest("figure").hidden = !visible.includes(link);
    });
  }
  for (const link of photos) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      index = visible.indexOf(link);
      show(0);
      lightbox.showModal();
    });
  }
  document.querySelector("#previous").addEventListener("click", () => show(-1));
  document.querySelector("#next").addEventListener("click", () => show(1));
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  document.querySelector(".filter-row").hidden = false;
}

if (document.querySelector("#dish-search")) initializeMenu();
if (document.querySelector("#lightbox")) initializeGallery();

function initializeHomepagePhotos() {
  const sceneNames = ["Grilled meat & rice", "Beef phở & fresh herbs", "Inside Phở Real"];
  const scenes = Array.from(document.querySelectorAll(".dining-backdrops img"));
  const buttons = Array.from(document.querySelectorAll("[data-scene]"));
  const caption = document.querySelector(".scene-caption");
  document.querySelector(".hero-controls").hidden = false;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const selected = Number(button.dataset.scene);
      scenes.forEach((image, index) => image.classList.toggle("shown", index === selected));
      buttons.forEach((option, index) =>
        option.setAttribute("aria-pressed", String(index === selected)),
      );
      caption.textContent = sceneNames[selected];
    });
  }
}
if (document.querySelector(".dining-hero")) initializeHomepagePhotos();
