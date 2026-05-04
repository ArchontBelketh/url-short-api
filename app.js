const STORAGE_KEY = "shortly-links";
const COPY_RESET_DELAY = 1800;

const form = document.querySelector("#shorten-form");
const urlInput = document.querySelector("#url-input");
const errorMessage = document.querySelector("#url-error");
const linkList = document.querySelector("#link-list");
const copyStatus = document.querySelector("#copy-status");
const menuToggle = document.querySelector(".menu-toggle");
const navPanel = document.querySelector("#primary-navigation");

const state = {
  links: [],
  copiedId: null,
  copyTimer: null,
  isSubmitting: false,
};

initializeApp();

function initializeApp() {
  loadStoredLinks();
  renderStoredLinks();
  bindEvents();
}

function bindEvents() {
  form.addEventListener("submit", handleSubmit);
  linkList.addEventListener("click", handleLinkListClick);
  menuToggle.addEventListener("click", toggleMenu);
  navPanel.addEventListener("click", handleNavigationClick);
  document.addEventListener("click", handleOutsideMenuClick);
  document.addEventListener("keydown", handleDocumentKeydown);
  window.addEventListener("resize", handleResize);
  urlInput.addEventListener("input", clearErrorState);
}

function loadStoredLinks() {
  try {
    const parsedLinks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    state.links = Array.isArray(parsedLinks) ? parsedLinks : [];
  } catch {
    state.links = [];
  }
}

function persistLinks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.links));
}

function renderStoredLinks() {
  const fragment = document.createDocumentFragment();

  state.links.forEach((link) => {
    fragment.append(createLinkListItem(link));
  });

  linkList.replaceChildren(fragment);
}

async function handleSubmit(event) {
  event.preventDefault();

  if (state.isSubmitting) {
    return;
  }

  const rawValue = urlInput.value.trim();

  if (!rawValue) {
    showFieldError("Please add a link");
    urlInput.focus();
    return;
  }

  const normalizedUrl = normalizeUrl(rawValue);

  if (!normalizedUrl) {
    showFieldError("Please enter a valid URL");
    urlInput.focus();
    return;
  }

  clearErrorState();
  setSubmittingState(true);

  try {
    const shortenedLink = await requestShortLink(normalizedUrl);
      const linkEntry = {
      id: createLinkId(),
      originalUrl: normalizedUrl,
      shortUrl: shortenedLink,
    };

    state.links.unshift(linkEntry);
    persistLinks();
    prependLinkItem(linkEntry);
    form.reset();
    urlInput.focus();
  } catch (error) {
    showFieldError(error.message || "Unable to shorten this link right now");
    urlInput.focus();
  } finally {
    setSubmittingState(false);
  }
}

function normalizeUrl(value) {
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  try {
    const parsed = new URL(candidate);
    return parsed.href;
  } catch {
    return "";
  }
}

async function requestShortLink(url) {
  const response = await fetch("https://cleanuri.com/api/v1/shorten", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ url }),
  });

  if (!response.ok) {
    throw new Error("The shortening service is unavailable. Please try again.");
  }

  const payload = await response.json();

  if (!payload.result_url) {
    throw new Error("The API did not return a shortened link");
  }

  return payload.result_url;
}

function prependLinkItem(link) {
  linkList.prepend(createLinkListItem(link));
}

function createLinkListItem(link) {
  const listItem = document.createElement("li");
  listItem.className = "link-card";
  listItem.dataset.linkId = link.id;

  const original = document.createElement("p");
  original.className = "link-card__original";
  original.textContent = link.originalUrl;
  original.title = link.originalUrl;

  const short = document.createElement("a");
  short.className = "link-card__short";
  short.href = link.shortUrl;
  short.target = "_blank";
  short.rel = "noopener noreferrer";
  short.textContent = link.shortUrl;

  const actions = document.createElement("div");
  actions.className = "link-card__actions";

  const copyButton = document.createElement("button");
  copyButton.className = "button copy-button";
  copyButton.type = "button";
  copyButton.dataset.copyButton = "true";
  copyButton.dataset.linkId = link.id;
  copyButton.dataset.copied = state.copiedId === link.id ? "true" : "false";
  copyButton.textContent = state.copiedId === link.id ? "Copied!" : "Copy";
  copyButton.setAttribute("aria-label", `Copy shortened URL for ${link.originalUrl}`);

  actions.append(copyButton);
  listItem.append(original, short, actions);

  return listItem;
}

async function handleLinkListClick(event) {
  const button = event.target.closest("[data-copy-button='true']");

  if (!button) {
    return;
  }

  const linkId = button.dataset.linkId;
  const link = state.links.find((entry) => entry.id === linkId);

  if (!link) {
    return;
  }

  try {
    await copyToClipboard(link.shortUrl);
    setCopiedState(linkId);
    copyStatus.textContent = `Copied ${link.shortUrl} to clipboard`;
  } catch {
    copyStatus.textContent = "Copy failed. Please copy the link manually.";
  }
}

function createLinkId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `link-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function copyToClipboard(value) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const helperInput = document.createElement("textarea");
  helperInput.value = value;
  helperInput.setAttribute("readonly", "");
  helperInput.style.position = "absolute";
  helperInput.style.left = "-9999px";
  document.body.append(helperInput);
  helperInput.select();
  const didCopy = document.execCommand("copy");
  helperInput.remove();

  if (!didCopy) {
    throw new Error("Copy command failed");
  }
}

function setCopiedState(linkId) {
  state.copiedId = linkId;
  updateCopyButtons();

  window.clearTimeout(state.copyTimer);
  state.copyTimer = window.setTimeout(() => {
    state.copiedId = null;
    updateCopyButtons();
  }, COPY_RESET_DELAY);
}

function updateCopyButtons() {
  const buttons = linkList.querySelectorAll("[data-copy-button='true']");

  buttons.forEach((button) => {
    const isCopied = button.dataset.linkId === state.copiedId;
    button.dataset.copied = String(isCopied);
    button.textContent = isCopied ? "Copied!" : "Copy";
  });
}

function showFieldError(message) {
  errorMessage.textContent = message;
  urlInput.setAttribute("aria-invalid", "true");
}

function clearErrorState() {
  errorMessage.textContent = "";
  urlInput.removeAttribute("aria-invalid");
}

function setSubmittingState(isSubmitting) {
  state.isSubmitting = isSubmitting;
  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = isSubmitting;
  submitButton.textContent = isSubmitting ? "Shortening..." : "Shorten It!";
}

function toggleMenu() {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuState(!isExpanded);
}

function setMenuState(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  navPanel.classList.toggle("is-open", isOpen);
}

function handleOutsideMenuClick(event) {
  if (!navPanel.classList.contains("is-open")) {
    return;
  }

  const clickedInsideMenu = event.target.closest(".site-header");

  if (!clickedInsideMenu) {
    setMenuState(false);
  }
}

function handleNavigationClick(event) {
  if (window.innerWidth <= 768 && event.target.closest("a")) {
    setMenuState(false);
  }
}

function handleDocumentKeydown(event) {
  if (event.key === "Escape" && navPanel.classList.contains("is-open")) {
    setMenuState(false);
    menuToggle.focus();
  }
}

function handleResize() {
  if (window.innerWidth > 768) {
    setMenuState(false);
    return;
  }
}

handleResize();
