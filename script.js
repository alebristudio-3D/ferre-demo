"use strict";

/*
 * CONFIGURACIÓN EDITABLE DEL NEGOCIO
 * Sustituye estos datos provisionales antes de publicar el sitio para un negocio real.
 * Cuando todos los datos sean reales, cambia isDemo a false para habilitar el JSON-LD.
 */
const siteConfig = {
  isDemo: true,
  businessName: "Ferretería Industrial",
  tagline: "Herramientas y suministros para que tu operación no se detenga.",
  whatsappNumber: "5212220000000",
  phoneDisplay: "222 000 0000",
  email: "ventas@ferreteriaindustrial.mx",
  address: "Puebla, Puebla",
  businessHours: "Lun–Vie 8:30–18:00 · Sáb 9:00–14:00",
  facebookUrl: "#",
  instagramUrl: "#",
  canonicalUrl: "https://example.com/"
};

const products = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
const STORAGE_KEY = "ferreteria-industrial-quote-v1";
const fallbackImage = "assets/products/consumibles.svg";

const state = {
  search: "",
  category: "",
  brand: "",
  sort: "featured",
  quote: loadQuote(),
  activeProduct: null,
  lastFocusedElement: null,
  drawerLastFocusedElement: null,
  toastTimer: null,
  searchTrackTimer: null
};

const elements = {};

document.addEventListener("DOMContentLoaded", init);

function init() {
  cacheElements();
  applySiteConfig();
  populateFilters();
  bindEvents();
  renderFeaturedProducts();
  renderQuote();
  document.getElementById("current-year").textContent = String(new Date().getFullYear());

  window.setTimeout(() => {
    elements.catalogLoading.hidden = true;
    elements.catalogProducts.hidden = false;
    renderCatalog();
  }, 280);
}

function cacheElements() {
  elements.menuToggle = document.querySelector(".menu-toggle");
  elements.mainNav = document.getElementById("main-nav");
  elements.featuredProducts = document.getElementById("featured-products");
  elements.catalogProducts = document.getElementById("catalog-products");
  elements.catalogLoading = document.getElementById("catalog-loading");
  elements.emptyState = document.getElementById("empty-state");
  elements.resultsCount = document.getElementById("results-count");
  elements.search = document.getElementById("catalog-search");
  elements.category = document.getElementById("category-filter");
  elements.brand = document.getElementById("brand-filter");
  elements.sort = document.getElementById("sort-filter");
  elements.productModal = document.getElementById("product-modal");
  elements.modalClose = document.querySelector(".modal__close");
  elements.modalImage = document.getElementById("modal-image");
  elements.modalCategory = document.getElementById("modal-category");
  elements.modalTitle = document.getElementById("modal-title");
  elements.modalBrand = document.getElementById("modal-brand");
  elements.modalSku = document.getElementById("modal-sku");
  elements.modalDescription = document.getElementById("modal-description");
  elements.modalSpecs = document.getElementById("modal-specs");
  elements.modalAvailability = document.getElementById("modal-availability");
  elements.modalQuantity = document.getElementById("modal-quantity");
  elements.modalComment = document.getElementById("modal-comment");
  elements.modalWhatsapp = document.getElementById("modal-whatsapp");
  elements.modalAdd = document.getElementById("modal-add");
  elements.quoteDrawer = document.getElementById("quote-drawer");
  elements.quoteOverlay = document.getElementById("quote-overlay");
  elements.drawerClose = document.querySelector(".drawer-close");
  elements.drawerBrowse = document.querySelector(".drawer-browse");
  elements.quoteEmpty = document.getElementById("quote-empty");
  elements.quoteItems = document.getElementById("quote-items");
  elements.quoteFooter = document.getElementById("quote-footer");
  elements.quoteTotalItems = document.getElementById("quote-total-items");
  elements.sendQuote = document.getElementById("send-quote");
  elements.clearQuote = document.getElementById("clear-quote");
  elements.contactForm = document.getElementById("contact-form");
  elements.toast = document.getElementById("toast");
}

function applySiteConfig() {
  document.querySelectorAll("[data-site]").forEach((node) => {
    const key = node.dataset.site;
    if (Object.prototype.hasOwnProperty.call(siteConfig, key)) {
      node.textContent = siteConfig[key];
    }
  });

  document.querySelectorAll('[data-site-href="phone"]').forEach((link) => {
    link.href = `tel:+${normalizePhone(siteConfig.whatsappNumber)}`;
  });

  document.querySelectorAll('[data-site-href="email"]').forEach((link) => {
    link.href = `mailto:${siteConfig.email}`;
  });

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = siteConfig.canonicalUrl;

  if (!siteConfig.isDemo) {
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "HardwareStore",
      name: siteConfig.businessName,
      url: siteConfig.canonicalUrl,
      telephone: `+${normalizePhone(siteConfig.whatsappNumber)}`,
      email: siteConfig.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: siteConfig.address,
        addressCountry: "MX"
      }
    };
    document.getElementById("structured-data").textContent = JSON.stringify(structuredData);
  }
}

function bindEvents() {
  elements.menuToggle.addEventListener("click", toggleMenu);
  elements.mainNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.querySelectorAll(".js-whatsapp-general").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      trackEvent("click_whatsapp_general", { location: link.dataset.location || "unknown" });
      openWhatsApp("Hola, vi su catálogo en línea y me gustaría recibir información sobre sus productos.");
    });
  });

  document.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", () => activateCategory(card.dataset.category));
  });

  document.querySelectorAll("[data-footer-category]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      activateCategory(link.dataset.footerCategory);
    });
  });

  elements.search.addEventListener("input", () => {
    state.search = elements.search.value.trim();
    renderCatalog();
    window.clearTimeout(state.searchTrackTimer);
    state.searchTrackTimer = window.setTimeout(() => {
      if (state.search) trackEvent("catalog_search", { search_term: state.search });
    }, 500);
  });

  elements.category.addEventListener("change", () => {
    state.category = elements.category.value;
    trackEvent("catalog_filter", { filter_type: "category", filter_value: state.category || "all" });
    renderCatalog();
  });

  elements.brand.addEventListener("change", () => {
    state.brand = elements.brand.value;
    trackEvent("catalog_filter", { filter_type: "brand", filter_value: state.brand || "all" });
    renderCatalog();
  });

  elements.sort.addEventListener("change", () => {
    state.sort = elements.sort.value;
    trackEvent("catalog_filter", { filter_type: "sort", filter_value: state.sort });
    renderCatalog();
  });

  document.querySelectorAll(".clear-filters").forEach((button) => {
    button.addEventListener("click", clearFilters);
  });

  elements.featuredProducts.addEventListener("click", handleProductAction);
  elements.catalogProducts.addEventListener("click", handleProductAction);

  elements.modalClose.addEventListener("click", closeProductModal);
  elements.productModal.addEventListener("mousedown", (event) => {
    if (event.target === elements.productModal) closeProductModal();
  });
  elements.modalQuantity.addEventListener("change", () => {
    elements.modalQuantity.value = String(normalizeQuantity(elements.modalQuantity.value));
  });
  elements.modalWhatsapp.addEventListener("click", sendActiveProductMessage);
  elements.modalAdd.addEventListener("click", addActiveProductToQuote);

  document.querySelectorAll(".quote-trigger, .quote-trigger-inline").forEach((button) => {
    button.addEventListener("click", openQuoteDrawer);
  });
  elements.drawerClose.addEventListener("click", closeQuoteDrawer);
  elements.quoteOverlay.addEventListener("click", closeQuoteDrawer);
  elements.drawerBrowse.addEventListener("click", () => {
    closeQuoteDrawer();
    document.getElementById("catalogo").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });
  elements.quoteItems.addEventListener("click", handleQuoteClick);
  elements.quoteItems.addEventListener("change", handleQuoteChange);
  elements.sendQuote.addEventListener("click", sendQuoteMessage);
  elements.clearQuote.addEventListener("click", clearQuote);

  elements.contactForm.addEventListener("submit", handleContactSubmit);
  elements.contactForm.addEventListener("input", (event) => clearFieldError(event.target));
  document.querySelectorAll(".privacy-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showToast("Aviso de privacidad pendiente de sustituir por el documento real del negocio.");
    });
  });

  document.addEventListener("keydown", handleGlobalKeydown);
  document.addEventListener("click", (event) => {
    if (
      elements.mainNav.classList.contains("is-open") &&
      !event.target.closest(".main-nav") &&
      !event.target.closest(".menu-toggle")
    ) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1024) closeMenu();
  });
}

function populateFilters() {
  const categories = [...new Set(products.map((product) => product.category))].sort(localeSort);
  const brands = [...new Set(products.map((product) => product.brand))].sort(localeSort);

  categories.forEach((category) => {
    elements.category.add(new Option(category, category));
  });

  brands.forEach((brand) => {
    elements.brand.add(new Option(brand, brand));
  });
}

function renderFeaturedProducts() {
  const featured = products.filter((product) => product.featured).slice(0, 6);
  elements.featuredProducts.innerHTML = featured.map(productCardTemplate).join("");
}

function renderCatalog() {
  const term = normalizeText(state.search);
  let filtered = products.filter((product) => {
    const searchable = normalizeText([
      product.name,
      product.sku,
      product.brand,
      product.category,
      product.shortDescription,
      ...(product.tags || [])
    ].join(" "));

    return (
      (!term || searchable.includes(term)) &&
      (!state.category || product.category === state.category) &&
      (!state.brand || product.brand === state.brand)
    );
  });

  filtered = [...filtered].sort((a, b) => {
    if (state.sort === "name") return localeSort(a.name, b.name);
    if (state.sort === "category") return localeSort(a.category, b.category) || localeSort(a.name, b.name);
    return Number(b.featured) - Number(a.featured) || localeSort(a.name, b.name);
  });

  elements.resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "producto encontrado" : "productos encontrados"}`;
  elements.catalogProducts.innerHTML = filtered.map(productCardTemplate).join("");
  elements.catalogProducts.hidden = filtered.length === 0;
  elements.emptyState.hidden = filtered.length !== 0;
}

function productCardTemplate(product) {
  const availableClass = product.availability === "Disponible" ? " is-available" : "";
  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <div class="product-card__image">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" width="800" height="600" loading="lazy" data-fallback-image>
        <span class="product-card__price">${escapeHtml(product.priceLabel)}</span>
      </div>
      <div class="product-card__body">
        <p class="product-card__category">${escapeHtml(product.category)}</p>
        <h3>${escapeHtml(product.name)}</h3>
        <div class="product-card__meta"><span>${escapeHtml(product.brand)}</span><span>SKU: ${escapeHtml(product.sku)}</span></div>
        <p class="product-card__description">${escapeHtml(product.shortDescription)}</p>
        <p class="availability${availableClass}">${escapeHtml(product.availability)}</p>
        <div class="product-card__actions">
          <button class="button button--ghost product-details" type="button" data-action="details">Ver detalles</button>
          <button class="button button--dark product-add" type="button" data-action="add"><svg aria-hidden="true"><use href="#icon-plus"/></svg> Agregar</button>
          <button class="button button--whatsapp product-whatsapp" type="button" data-action="whatsapp"><svg aria-hidden="true"><use href="#icon-message"/></svg> Preguntar por este producto</button>
        </div>
      </div>
    </article>
  `;
}

function handleProductAction(event) {
  const button = event.target.closest("[data-action]");
  const card = event.target.closest("[data-product-id]");
  if (!button || !card) return;

  const product = findProduct(card.dataset.productId);
  if (!product) return;

  if (button.dataset.action === "details") openProductModal(product, button);
  if (button.dataset.action === "add") addToQuote(product.id, 1);
  if (button.dataset.action === "whatsapp") sendProductMessage(product, 1, "");
}

function openProductModal(product, trigger) {
  state.activeProduct = product;
  state.lastFocusedElement = trigger || document.activeElement;

  elements.modalImage.src = product.image;
  elements.modalImage.alt = product.name;
  elements.modalCategory.textContent = product.category;
  elements.modalTitle.textContent = product.name;
  elements.modalBrand.textContent = product.brand;
  elements.modalSku.textContent = `SKU: ${product.sku}`;
  elements.modalDescription.textContent = product.description;
  elements.modalSpecs.innerHTML = product.specifications.map((spec) => `<li>${escapeHtml(spec)}</li>`).join("");
  elements.modalAvailability.textContent = product.availability;
  elements.modalAvailability.classList.toggle("is-available", product.availability === "Disponible");
  elements.modalQuantity.value = "1";
  elements.modalComment.value = "";

  elements.productModal.hidden = false;
  document.body.classList.add("no-scroll");
  elements.modalClose.focus();
  trackEvent("view_product", {
    product_id: product.id,
    product_name: product.name,
    category: product.category
  });
}

function closeProductModal() {
  if (elements.productModal.hidden) return;
  elements.productModal.hidden = true;
  state.activeProduct = null;
  syncBodyScroll();
  if (state.lastFocusedElement && document.contains(state.lastFocusedElement)) {
    state.lastFocusedElement.focus();
  }
}

function sendActiveProductMessage() {
  if (!state.activeProduct) return;
  sendProductMessage(
    state.activeProduct,
    normalizeQuantity(elements.modalQuantity.value),
    elements.modalComment.value.trim()
  );
}

function sendProductMessage(product, quantity, comment) {
  const lines = [
    "Hola, me gustaría solicitar información sobre este producto:",
    "",
    `${product.name} — SKU: ${product.sku}`,
    `Cantidad: ${quantity}`,
    `Marca: ${product.brand}`
  ];
  if (comment) lines.push(`Comentario: ${comment}`);
  lines.push("", "¿Me pueden compartir precio, disponibilidad y tiempo de entrega?");

  trackEvent("click_whatsapp_product", {
    product_id: product.id,
    product_name: product.name
  });
  openWhatsApp(lines.join("\n"));
}

function addActiveProductToQuote() {
  if (!state.activeProduct) return;
  addToQuote(state.activeProduct.id, normalizeQuantity(elements.modalQuantity.value));
}

function addToQuote(productId, quantity) {
  const product = findProduct(productId);
  if (!product) return;

  const existing = state.quote.find((item) => item.id === productId);
  if (existing) {
    existing.quantity = Math.min(999, existing.quantity + normalizeQuantity(quantity));
  } else {
    state.quote.push({ id: productId, quantity: normalizeQuantity(quantity) });
  }

  persistQuote();
  renderQuote();
  showToast(`${product.name} se agregó a tu cotización.`);
  trackEvent("add_to_quote", { product_id: product.id, product_name: product.name });
}

function removeFromQuote(productId) {
  const product = findProduct(productId);
  state.quote = state.quote.filter((item) => item.id !== productId);
  persistQuote();
  renderQuote();
  if (product) {
    showToast(`${product.name} se eliminó de la lista.`);
    trackEvent("remove_from_quote", { product_id: product.id, product_name: product.name });
  }
}

function updateQuoteQuantity(productId, quantity) {
  const item = state.quote.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity = normalizeQuantity(quantity);
  persistQuote();
  renderQuote();
}

function renderQuote() {
  state.quote = state.quote.filter((item) => findProduct(item.id));
  const itemCount = state.quote.length;
  const totalUnits = state.quote.reduce((total, item) => total + item.quantity, 0);

  document.querySelectorAll(".quote-count, .quote-count-inline").forEach((counter) => {
    counter.textContent = String(totalUnits);
  });
  document.querySelectorAll(".quote-trigger").forEach((button) => {
    button.setAttribute("aria-label", `Abrir lista de cotización, ${totalUnits} ${totalUnits === 1 ? "producto" : "productos"}`);
  });

  elements.quoteEmpty.hidden = itemCount > 0;
  elements.quoteFooter.hidden = itemCount === 0;
  elements.quoteTotalItems.textContent = String(itemCount);

  elements.quoteItems.innerHTML = state.quote.map((item) => {
    const product = findProduct(item.id);
    return `
      <article class="quote-item" data-quote-id="${escapeHtml(product.id)}">
        <img class="quote-item__image" src="${escapeHtml(product.image)}" alt="" width="76" height="76" data-fallback-image>
        <div>
          <h3>${escapeHtml(product.name)}</h3>
          <p class="quote-item__sku">SKU: ${escapeHtml(product.sku)}</p>
          <div class="quantity-control" aria-label="Cantidad de ${escapeHtml(product.name)}">
            <button type="button" data-quote-action="decrease" aria-label="Disminuir cantidad"><svg><use href="#icon-minus"/></svg></button>
            <input type="number" min="1" max="999" value="${item.quantity}" aria-label="Cantidad">
            <button type="button" data-quote-action="increase" aria-label="Aumentar cantidad"><svg><use href="#icon-plus"/></svg></button>
          </div>
        </div>
        <button class="quote-item__remove" type="button" data-quote-action="remove" aria-label="Eliminar ${escapeHtml(product.name)}"><svg><use href="#icon-trash"/></svg></button>
      </article>
    `;
  }).join("");

  attachImageFallbacks();
}

function handleQuoteClick(event) {
  const actionButton = event.target.closest("[data-quote-action]");
  const itemNode = event.target.closest("[data-quote-id]");
  if (!actionButton || !itemNode) return;

  const productId = itemNode.dataset.quoteId;
  const item = state.quote.find((entry) => entry.id === productId);
  if (!item) return;

  if (actionButton.dataset.quoteAction === "remove") {
    removeFromQuote(productId);
    return;
  }

  if (actionButton.dataset.quoteAction === "increase") updateQuoteQuantity(productId, item.quantity + 1);
  if (actionButton.dataset.quoteAction === "decrease") updateQuoteQuantity(productId, Math.max(1, item.quantity - 1));
}

function handleQuoteChange(event) {
  const input = event.target.closest('input[type="number"]');
  const itemNode = event.target.closest("[data-quote-id]");
  if (!input || !itemNode) return;
  updateQuoteQuantity(itemNode.dataset.quoteId, input.value);
}

function clearQuote() {
  if (!state.quote.length) return;
  state.quote = [];
  persistQuote();
  renderQuote();
  showToast("La lista de cotización se vació.");
}

function sendQuoteMessage() {
  if (!state.quote.length) {
    showToast("Agrega al menos un producto antes de solicitar la cotización.");
    return;
  }

  const productLines = state.quote.map((item, index) => {
    const product = findProduct(item.id);
    return `${index + 1}. ${product.name} — SKU: ${product.sku} — Cantidad: ${item.quantity}`;
  });

  const message = [
    "Hola, me gustaría solicitar una cotización de los siguientes productos:",
    "",
    ...productLines,
    "",
    "Nombre:",
    "Empresa:",
    "Comentarios:",
    "",
    "¿Me pueden compartir precio, disponibilidad y tiempo de entrega?"
  ].join("\n");

  trackEvent("send_quote_whatsapp", { items_count: state.quote.length });
  openWhatsApp(message);
}

function openQuoteDrawer() {
  if (!elements.productModal.hidden) closeProductModal();
  state.drawerLastFocusedElement = document.activeElement;
  elements.quoteOverlay.hidden = false;
  elements.quoteDrawer.classList.add("is-open");
  elements.quoteDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  window.setTimeout(() => elements.drawerClose.focus(), 20);
}

function closeQuoteDrawer() {
  if (!elements.quoteDrawer.classList.contains("is-open")) return;
  elements.quoteDrawer.classList.remove("is-open");
  elements.quoteDrawer.setAttribute("aria-hidden", "true");
  elements.quoteOverlay.hidden = true;
  syncBodyScroll();
  if (state.drawerLastFocusedElement && document.contains(state.drawerLastFocusedElement)) {
    state.drawerLastFocusedElement.focus();
  }
}

function handleContactSubmit(event) {
  event.preventDefault();
  const form = elements.contactForm;
  const data = new FormData(form);
  const fields = {
    name: form.elements.name,
    company: form.elements.company,
    phone: form.elements.phone,
    email: form.elements.email,
    subject: form.elements.subject,
    message: form.elements.message,
    privacy: form.elements.privacy
  };

  let valid = true;
  if (!data.get("name")?.trim()) valid = setFieldError(fields.name, "Escribe tu nombre.") && false;
  if (!data.get("phone")?.trim() || normalizePhone(data.get("phone")).length < 10) valid = setFieldError(fields.phone, "Escribe un teléfono de al menos 10 dígitos.") && false;
  if (data.get("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.get("email").trim())) valid = setFieldError(fields.email, "Revisa el formato del correo.") && false;
  if (!data.get("subject")) valid = setFieldError(fields.subject, "Selecciona el motivo de contacto.") && false;
  if (!data.get("message")?.trim()) valid = setFieldError(fields.message, "Cuéntanos brevemente qué necesitas.") && false;
  if (!fields.privacy.checked) valid = setFieldError(fields.privacy, "Necesitas aceptar el uso de datos para continuar.") && false;

  if (!valid) {
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const lines = [
    "Hola, me gustaría solicitar información desde su catálogo en línea.",
    "",
    `Nombre: ${data.get("name").trim()}`,
    `Empresa: ${data.get("company")?.trim() || "No indicada"}`,
    `Teléfono: ${data.get("phone").trim()}`,
    `Correo: ${data.get("email")?.trim() || "No indicado"}`,
    `Motivo: ${data.get("subject")}`,
    "",
    `Mensaje: ${data.get("message").trim()}`
  ];

  trackEvent("submit_contact_whatsapp", { subject: data.get("subject") });
  openWhatsApp(lines.join("\n"));
}

function setFieldError(field, message) {
  field.setAttribute("aria-invalid", "true");
  const wrapper = field.closest(".field");
  const error = wrapper?.querySelector(".field-error");
  if (error) {
    error.textContent = message;
    if (!error.id) error.id = `${field.id}-error`;
    field.setAttribute("aria-describedby", error.id);
  }
  return true;
}

function clearFieldError(field) {
  if (!field?.matches("input, select, textarea")) return;
  field.removeAttribute("aria-invalid");
  field.removeAttribute("aria-describedby");
  const error = field.closest(".field")?.querySelector(".field-error");
  if (error) error.textContent = "";
}

function activateCategory(category) {
  state.category = category;
  elements.category.value = category;
  renderCatalog();
  trackEvent("catalog_filter", { filter_type: "category", filter_value: category });
  document.getElementById("catalogo").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function clearFilters() {
  state.search = "";
  state.category = "";
  state.brand = "";
  state.sort = "featured";
  elements.search.value = "";
  elements.category.value = "";
  elements.brand.value = "";
  elements.sort.value = "featured";
  renderCatalog();
  elements.search.focus();
}

function toggleMenu() {
  const isOpen = elements.mainNav.classList.toggle("is-open");
  elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
  elements.menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
  elements.menuToggle.querySelector("use").setAttribute("href", isOpen ? "#icon-close" : "#icon-menu");
}

function closeMenu() {
  elements.mainNav.classList.remove("is-open");
  elements.menuToggle.setAttribute("aria-expanded", "false");
  elements.menuToggle.setAttribute("aria-label", "Abrir menú");
  elements.menuToggle.querySelector("use").setAttribute("href", "#icon-menu");
}

function handleGlobalKeydown(event) {
  if (event.key === "Escape") {
    if (!elements.productModal.hidden) {
      closeProductModal();
      return;
    }
    if (elements.quoteDrawer.classList.contains("is-open")) {
      closeQuoteDrawer();
      return;
    }
    closeMenu();
  }

  if (event.key !== "Tab") return;
  if (!elements.productModal.hidden) trapFocus(event, elements.productModal.querySelector(".modal"));
  else if (elements.quoteDrawer.classList.contains("is-open")) trapFocus(event, elements.quoteDrawer);
}

function trapFocus(event, container) {
  const focusable = [...container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((element) => !element.hidden && element.offsetParent !== null);

  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function openWhatsApp(message) {
  const number = normalizePhone(siteConfig.whatsappNumber);
  if (number.length < 10 || number.length > 15) {
    showToast("Configura un número de WhatsApp válido antes de publicar.");
    return;
  }

  const whatsappUrl = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

function showToast(message) {
  window.clearTimeout(state.toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  state.toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 3200);
}

function findProduct(id) {
  return products.find((product) => product.id === id);
}

function normalizeQuantity(value) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(999, Math.max(1, parsed));
}

function normalizePhone(value) {
  return String(value || "").replace(/\D/g, "");
}

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function localeSort(a, b) {
  return String(a).localeCompare(String(b), "es", { sensitivity: "base" });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function loadQuote() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored
      .filter((item) => item && typeof item.id === "string")
      .map((item) => ({ id: item.id, quantity: normalizeQuantity(item.quantity) }));
  } catch {
    return [];
  }
}

function persistQuote() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.quote));
  } catch {
    showToast("La lista funciona, pero este navegador no permitió guardarla.");
  }
}

function attachImageFallbacks() {
  document.querySelectorAll("img[data-fallback-image]").forEach((image) => {
    if (image.dataset.fallbackBound) return;
    image.dataset.fallbackBound = "true";
    image.addEventListener("error", () => {
      image.removeAttribute("data-fallback-image");
      image.src = fallbackImage;
    }, { once: true });
  });
}

function syncBodyScroll() {
  const modalOpen = !elements.productModal.hidden;
  const drawerOpen = elements.quoteDrawer.classList.contains("is-open");
  document.body.classList.toggle("no-scroll", modalOpen || drawerOpen);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function trackEvent(eventName, parameters = {}) {
  try {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...parameters });
    }
  } catch {
    // La analítica nunca debe interrumpir la experiencia.
  }
}

document.addEventListener("error", (event) => {
  if (event.target instanceof HTMLImageElement && event.target.hasAttribute("data-fallback-image")) {
    event.target.removeAttribute("data-fallback-image");
    event.target.src = fallbackImage;
  }
}, true);
