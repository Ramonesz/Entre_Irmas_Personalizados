const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const siteHeader = document.querySelector(".site-header");
const productCards = [...document.querySelectorAll(".product-card")];
const filterButtons = [...document.querySelectorAll(".filter-button")];
const filterIndicator = document.querySelector(".filter-indicator");
const productSearch = document.querySelector("#product-search");
const productDialog = document.querySelector(".product-dialog");
const imageLightbox = document.querySelector(".image-lightbox");
const imageLightboxImage = document.querySelector("#image-lightbox-image");
const imageLightboxClose = document.querySelector(".image-lightbox-close");
const dialogWhatsapp = document.querySelector(".dialog-whatsapp");
const contactForm = document.querySelector("#contact-form");
const whatsappNumber = "554999085234";
const contactAttendant = document.querySelector("#contact-attendant");
const dialogAttendant = document.querySelector("#dialog-attendant");
let selectedFilter = "todos";
let returnFocusTarget = null;
let imageLightboxReturnFocusTarget = null;
let dialogCarouselImages = [];
let dialogCarouselAlts = [];
let dialogCarouselIndex = 0;

function enhanceAttendantSelect(select, labelId) {
  const wrapper = select.closest(".attendant-select");
  const label = document.querySelector(`#${labelId}`);
  if (!wrapper || !label || !select.options.length) return;

  const menu = document.createElement("div");
  menu.id = `${select.id}-options`;
  menu.className = "attendant-select-options";
  menu.setAttribute("role", "listbox");
  menu.setAttribute("aria-labelledby", labelId);
  menu.setAttribute("aria-hidden", "true");

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "attendant-select-trigger";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", menu.id);

  let activeIndex = select.selectedIndex;
  const options = [...select.options].map((option, index) => {
    const item = document.createElement("div");
    item.id = `${select.id}-option-${index}`;
    item.className = "attendant-select-option";
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(index === select.selectedIndex));
    item.textContent = option.textContent;
    item.addEventListener("pointermove", () => setActive(index));
    item.addEventListener("click", () => chooseOption(index));
    menu.append(item);
    return item;
  });

  const setActive = (index) => {
    activeIndex = (index + options.length) % options.length;
    options.forEach((option, optionIndex) => {
      option.classList.toggle("is-active", optionIndex === activeIndex);
    });
    trigger.setAttribute("aria-activedescendant", options[activeIndex].id);
  };

  const close = () => {
    wrapper.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-hidden", "true");
    options.forEach((option) => option.classList.remove("is-active"));
  };

  const open = () => {
    activeIndex = select.selectedIndex;
    wrapper.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-hidden", "false");
    setActive(activeIndex);
  };

  const syncSelection = () => {
    const selectedOption = select.options[select.selectedIndex];
    trigger.textContent = selectedOption.textContent;
    trigger.setAttribute("aria-label", `${label.textContent.trim()}: ${selectedOption.textContent.trim()}`);
    options.forEach((option, index) => {
      option.setAttribute("aria-selected", String(index === select.selectedIndex));
    });
  };

  const chooseOption = (index) => {
    select.selectedIndex = index;
    syncSelection();
    select.dispatchEvent(new Event("change", { bubbles: true }));
    close();
    trigger.focus();
  };

  trigger.addEventListener("click", () => {
    if (wrapper.classList.contains("is-open")) close();
    else open();
  });

  trigger.addEventListener("keydown", (event) => {
    const isOpen = wrapper.classList.contains("is-open");
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        open();
        return;
      }
      setActive(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      if (!isOpen) open();
      setActive(event.key === "Home" ? 0 : options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      if (isOpen) {
        event.preventDefault();
        chooseOption(activeIndex);
      }
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      close();
    } else if (event.key === "Tab" && isOpen) {
      close();
    }
  });

  select.hidden = true;
  wrapper.insertBefore(trigger, select);
  wrapper.insertBefore(menu, select);
  select.addEventListener("change", syncSelection);
  document.addEventListener("pointerdown", (event) => {
    if (!wrapper.contains(event.target)) close();
  });
  syncSelection();
}

enhanceAttendantSelect(contactAttendant, "contact-attendant-label");
enhanceAttendantSelect(dialogAttendant, "dialog-attendant-label");

document.querySelectorAll(".category-product-photo[data-slides]").forEach((image) => {
  const slides = image.dataset.slides.split("|").filter((slide) => slide);
  if (slides.length < 2) return;

  const slideAlts = image.dataset.slideAlts?.split("|");
  const frame = image.closest(".category-image");
  const previousButton = frame.querySelector(".slideshow-previous");
  const nextButton = frame.querySelector(".slideshow-next");
  const initialIndex = slides.indexOf(image.getAttribute("src"));
  let activeIndex = initialIndex < 0 ? 0 : initialIndex;

  const showSlide = (direction) => {
    const nextIndex = (activeIndex + direction + slides.length) % slides.length;
    activeIndex = nextIndex;
    image.style.opacity = "0.5"; // retorno imediato ao toque
    const nextImage = new Image();
    nextImage.onload = () => {
      if (activeIndex !== nextIndex) return;
      image.src = nextImage.src;
      if (slideAlts?.[nextIndex]) image.alt = slideAlts[nextIndex];
      image.style.opacity = "1";
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        image.animate(
          [{ opacity: 0.4, transform: "scale(.96)" }, { opacity: 1, transform: "scale(1)" }],
          { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" },
        );
      }
    };
    nextImage.onerror = () => {
      if (activeIndex === nextIndex) image.style.opacity = "1";
      console.error(`Não foi possível carregar a imagem do catálogo: ${slides[nextIndex]}`);
    };
    nextImage.src = slides[nextIndex];
  };

  previousButton.addEventListener("click", () => showSlide(-1));
  nextButton.addEventListener("click", () => showSlide(1));

  // Troca automática a cada 3,5 s; um toque nas setas reinicia a contagem
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let timer;
  const restart = () => {
    window.clearInterval(timer);
    timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector("dialog[open]")) showSlide(1);
    }, 3500);
  };
  previousButton.addEventListener("click", restart);
  nextButton.addEventListener("click", restart);
  restart();

});

document.querySelectorAll(".category-image-view").forEach((button) => {
  button.addEventListener("click", () => {
    const frame = button.closest(".category-image");
    const image = frame.querySelector(".category-product-photo") || frame.querySelector(":scope > img");
    imageLightboxImage.src = image.currentSrc || image.src;
    imageLightboxImage.alt = image.alt;
    imageLightboxReturnFocusTarget = button;
    imageLightbox.showModal();
    imageLightboxClose.focus();
  });
});

imageLightboxClose.addEventListener("click", () => imageLightbox.close());
imageLightbox.addEventListener("click", (event) => {
  if (event.target === imageLightbox) imageLightbox.close();
});
imageLightbox.addEventListener("close", () => {
  if (imageLightboxReturnFocusTarget) imageLightboxReturnFocusTarget.focus();
});

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
  siteNav.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

window.addEventListener("scroll", () => {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
}, { passive: true });

document.querySelector("#current-year").textContent = new Date().getFullYear();

// Abre o WhatsApp direto: o envio nativo pode ser barrado pela regra form-action no redirecionamento
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm()) return;
  const name = document.querySelector("#contact-name").value.trim();
  const phone = normalizePhone(document.querySelector("#contact-phone").value);
  const message = document.querySelector("#contact-message").value.trim();
  window.location.assign(createWhatsappUrl([
    "Olá! Vim pelo site da Entre Irmãs Personalizados.",
    `Nome: ${name}`,
    `Telefone: ${phone}`,
    `Mensagem: ${message}`,
  ].join("\n"), contactAttendant.value));
});

function createProductMessage(productName) {
  return [
    "Olá! Vim pelo site da Entre Irmãs Personalizados.",
    `Tenho interesse em: ${productName}`,
    "Gostaria de saber o preço e as opções de personalização.",
  ].join("\n");
}

function createWhatsappUrl(message, number = whatsappNumber) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function normalizeText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

const searchAliasGroups = [
  {
    triggers: ["caneca", "canecas"],
    aliases: ["xícara", "xícaras", "café", "chá", "mug", "mugs"],
  },
  {
    triggers: ["kit", "kits", "presente", "presentear"],
    aliases: ["presente", "presentes", "presentear", "combo", "combos", "cesta", "cestas", "lembrança", "lembrancinha"],
  },
  {
    triggers: ["personalizado", "personalizada", "personalizados", "personalizadas"],
    aliases: ["sob medida", "customizado", "customizada", "customizar", "exclusivo", "arte", "desenho"],
  },
  {
    triggers: ["inicial"],
    aliases: ["letra", "monograma"],
  },
  {
    triggers: ["frase"],
    aliases: ["texto", "mensagem", "palavras"],
  },
];
const searchStopWords = new Set(["a", "as", "com", "da", "das", "de", "do", "dos", "e", "em", "o", "os", "para", "por", "pra", "seu", "sua", "um", "uma"]);

function createProductSearchWords(card) {
  const categories = card.dataset.categories
    ? card.dataset.categories.split(/\s+/)
    : [card.dataset.category];
  const source = normalizeText(`${card.dataset.name} ${card.dataset.description} ${categories.join(" ")}`);
  const words = new Set(source.split(/[^a-z0-9]+/).filter(Boolean));

  searchAliasGroups.forEach(({ triggers, aliases }) => {
    if (triggers.some((trigger) => source.includes(normalizeText(trigger)))) {
      normalizeText(aliases.join(" ")).split(/[^a-z0-9]+/).filter(Boolean).forEach((alias) => words.add(alias));
    }
  });

  return words;
}

const productSearchIndex = new Map(productCards.map((card) => [card, createProductSearchWords(card)]));

function editDistanceAtMost(left, right, limit) {
  if (Math.abs(left.length - right.length) > limit) return false;

  let previousRow = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    const currentRow = [leftIndex];
    let rowMinimum = leftIndex;

    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const cost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
      const distance = Math.min(
        currentRow[rightIndex - 1] + 1,
        previousRow[rightIndex] + 1,
        previousRow[rightIndex - 1] + cost,
      );
      currentRow.push(distance);
      rowMinimum = Math.min(rowMinimum, distance);
    }

    if (rowMinimum > limit) return false;
    previousRow = currentRow;
  }

  return previousRow[right.length] <= limit;
}

function matchesSearchTerm(term, words) {
  const editLimit = term.length >= 6 ? 2 : term.length >= 3 ? 1 : 0;
  return [...words].some((word) =>
    word.startsWith(term) ||
    (term.length >= 3 && word.includes(term)) ||
    (editLimit > 0 && editDistanceAtMost(term, word, editLimit))
  );
}

function showDialogCarouselImage(index) {
  if (!dialogCarouselImages.length) return;
  dialogCarouselIndex = (index + dialogCarouselImages.length) % dialogCarouselImages.length;
  const dialogImage = document.querySelector("#dialog-product-image");
  const dialogDots = document.querySelector(".dialog-carousel-dots");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    dialogImage.animate(
      [
        { opacity: 0.25, transform: "translateX(10px) scale(.985)" },
        { opacity: 1, transform: "translateX(0) scale(1)" },
      ],
      { duration: 380, easing: "cubic-bezier(.22,.78,.22,1)" },
    );
  }
  dialogImage.src = dialogCarouselImages[dialogCarouselIndex];
  dialogImage.alt = dialogCarouselAlts[dialogCarouselIndex] || "";

  dialogDots.querySelectorAll(".dialog-carousel-dot").forEach((dot, dotIndex) => {
    const isActive = dotIndex === dialogCarouselIndex;
    dot.classList.toggle("is-active", isActive);
    dot.setAttribute("aria-current", isActive ? "true" : "false");
  });
}

function createDialogCarousel(card) {
  dialogCarouselImages = card.dataset.images
    ? card.dataset.images.split("|").filter(Boolean)
    : [];
  dialogCarouselAlts = card.dataset.imageAlts
    ? card.dataset.imageAlts.split("|")
    : [];
  dialogCarouselIndex = 0;

  const dialogDots = document.querySelector(".dialog-carousel-dots");
  dialogDots.replaceChildren();

  const hasMultipleImages = dialogCarouselImages.length > 1;
  if (hasMultipleImages) {
    dialogCarouselImages.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "dialog-carousel-dot";
      dot.setAttribute("aria-label", `Mostrar foto ${index + 1}`);
      dot.addEventListener("click", () => showDialogCarouselImage(index));
      dialogDots.append(dot);
    });
  }

  document.querySelector(".dialog-carousel-previous").hidden = !hasMultipleImages;
  document.querySelector(".dialog-carousel-next").hidden = !hasMultipleImages;
  dialogDots.hidden = !hasMultipleImages;
  showDialogCarouselImage(0);
}

document.querySelector(".dialog-carousel-previous").addEventListener("click", () => {
  showDialogCarouselImage(dialogCarouselIndex - 1);
});

document.querySelector(".dialog-carousel-next").addEventListener("click", () => {
  showDialogCarouselImage(dialogCarouselIndex + 1);
});

document.querySelector("#dialog-product-image").addEventListener("click", () => {
  const dialogImage = document.querySelector("#dialog-product-image");
  imageLightboxImage.src = dialogImage.currentSrc || dialogImage.src;
  imageLightboxImage.alt = dialogImage.alt;
  imageLightboxReturnFocusTarget = dialogImage;
  imageLightbox.showModal();
  imageLightboxClose.focus();
});

function updateCatalog() {
  const searchTerms = normalizeText(productSearch.value.trim())
    .split(/[^a-z0-9]+/)
    .filter((term) => term && !searchStopWords.has(term));
  let visibleCount = 0;
  let productCount = 0;

  productCards.forEach((card) => {
    const categories = card.dataset.categories
      ? card.dataset.categories.split(/\s+/)
      : [card.dataset.category];
    const matchesCategory = selectedFilter === "todos" || categories.includes(selectedFilter);
    const matchesSearch = searchTerms.every((term) => matchesSearchTerm(term, productSearchIndex.get(card)));
    const excludedFromCategoryFilter =
      (selectedFilter !== "todos" || searchTerms.length > 0) && card.dataset.excludeFromCategoryFilters === "true";
    const isVisible = matchesCategory && matchesSearch && !excludedFromCategoryFilter;

    card.hidden = !isVisible;
    if (isVisible) {
      visibleCount += 1;
      // O cartão "em breve" aparece, mas não conta como produto
      if (card.dataset.excludeFromCategoryFilters !== "true") productCount += 1;
    }
  });

  document.querySelector("#catalog-results").textContent =
    `${productCount} ${productCount === 1 ? "produto encontrado" : "produtos encontrados"}`;
  document.querySelector("#catalog-empty").hidden = visibleCount > 0;
}

productCards.forEach((card) => {
  const productName = card.dataset.name;
  const whatsappLink = card.querySelector(".product-whatsapp");
  if (whatsappLink) {
    whatsappLink.href = createWhatsappUrl(createProductMessage(productName));
  }

  const detailsTrigger = card.querySelector(".product-details-trigger");
  if (!detailsTrigger) return;

  detailsTrigger.addEventListener("click", (event) => {
    const trigger = event.currentTarget;
    returnFocusTarget = trigger;
    createDialogCarousel(card);
    document.querySelector("#dialog-product-name").textContent = productName;
    document.querySelector("#dialog-product-description").textContent = card.dataset.description;
    dialogWhatsapp.href = createWhatsappUrl(createProductMessage(productName), dialogAttendant.value);
    productDialog.showModal();
    document.querySelector(".dialog-close").focus();
  });
});

function moveFilterIndicator(button) {
  if (!filterIndicator) return;
  const containerRect = filterIndicator.parentElement.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  const inset = 4;
  filterIndicator.style.width = `${buttonRect.width - inset * 2}px`;
  filterIndicator.style.transform = `translateX(${buttonRect.left - containerRect.left - 1}px)`;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    moveFilterIndicator(button);
    updateCatalog();
  });
});

moveFilterIndicator(document.querySelector(".filter-button.is-active"));
window.addEventListener("resize", () => {
  moveFilterIndicator(document.querySelector(".filter-button.is-active"));
}, { passive: true });

productSearch.addEventListener("input", updateCatalog);
{
  const catalogSearch = productSearch.closest(".catalog-search");
  const searchToggle = catalogSearch.querySelector(".catalog-search-toggle");
  const searchClose = catalogSearch.querySelector(".catalog-search-close");

  const closeCatalogSearch = () => {
    productSearch.value = "";
    updateCatalog();
    catalogSearch.classList.remove("is-expanded");
    productSearch.blur();
  };

  searchToggle.addEventListener("pointerdown", (event) => {
    event.preventDefault();
  });

  searchToggle.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (catalogSearch.classList.contains("is-expanded")) {
      closeCatalogSearch();
    } else {
      catalogSearch.classList.add("is-expanded");
      window.setTimeout(() => productSearch.focus(), 260);
    }
  });

  searchClose.addEventListener("pointerdown", (event) => event.preventDefault());
  searchClose.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    closeCatalogSearch();
  });

  productSearch.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      productSearch.value = "";
      updateCatalog();
      catalogSearch.classList.remove("is-expanded");
      productSearch.blur();
    }
  });
}

dialogAttendant.addEventListener("change", () => {
  const name = document.querySelector("#dialog-product-name").textContent;
  dialogWhatsapp.href = createWhatsappUrl(createProductMessage(name), dialogAttendant.value);
});

document.querySelector(".dialog-close").addEventListener("click", () => productDialog.close());
productDialog.addEventListener("click", (event) => {
  if (event.target === productDialog) productDialog.close();
});
productDialog.addEventListener("close", () => {
  if (returnFocusTarget) returnFocusTarget.focus();
});

updateCatalog();

// Animações de entrada, rolagem e filtros
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const rise = [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "none" }];
  const timing = { duration: 550, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" };
  document.querySelectorAll(".hero-copy > *, .hero-art").forEach((element, index) => {
    element.animate(rise, { ...timing, delay: index * 90 });
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
        entry.target.style.opacity = "";
        entry.target.animate(rise, { ...timing, delay: index * 80 });
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.05 });
    document.querySelectorAll(".section-heading, .category-card, .catalog-heading, .product-card, .manifesto-copy, .contact-copy, .contact-form")
      .forEach((element) => {
        element.style.opacity = "0";
        observer.observe(element);
      });
  }
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      productCards.filter((card) => !card.hidden).forEach((card, index) => {
        card.style.opacity = "";
        card.animate(rise, { ...timing, duration: 200, delay: index * 20 });
      });
    });
  });
}

// Telefone (lei de Postel): aceita qualquer formato e envia um só
function normalizePhone(value) {
  let digits = value.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.startsWith("55") && digits.length >= 12) digits = digits.slice(2);
  return /^[1-9]{2}\d{8,9}$/.test(digits) ? `(${digits.slice(0, 2)}) ${digits.slice(2, -4)}-${digits.slice(-4)}` : "";
}

// Validação na hora
const fieldRules = [
  ["#contact-name", (v) => v.trim().length >= 2, "Digite seu nome."],
  ["#contact-phone", (v) => normalizePhone(v) !== "", "Digite o número com DDD. Ex.: 49 98888-7777"],
  ["#contact-message", (v) => v.trim().length >= 5, "Escreva um pouco sobre o que você procura."],
];
const validators = fieldRules.map(([selector, isValid, text]) => {
  const field = document.querySelector(selector);
  const error = document.createElement("small");
  error.className = "field-error";
  error.id = `${field.id}-error`;
  error.setAttribute("aria-live", "polite");
  field.after(error);
  field.setAttribute("aria-describedby", error.id);
  let touched = false;
  const check = () => {
    const valid = isValid(field.value);
    error.textContent = valid || !touched ? "" : text;
    field.setAttribute("aria-invalid", String(touched && !valid));
    field.classList.toggle("is-valid", valid);
    return valid;
  };
  field.addEventListener("input", check);
  field.addEventListener("blur", () => {
    touched = true;
    if (field.type === "tel") field.value = normalizePhone(field.value) || field.value;
    check();
  });
  return () => {
    touched = true;
    const valid = check();
    return valid ? null : field;
  };
});
contactForm.noValidate = true;
function validateForm() {
  const invalid = validators.map((validate) => validate()).filter(Boolean);
  invalid[0]?.focus();
  return invalid.length === 0;
}

// Tela esqueleto e entrada animada das imagens
document.querySelectorAll("main img").forEach((image) => {
  if (image.complete) return;
  image.classList.add("skeleton");
  const done = () => {
    image.classList.remove("skeleton");
    image.animate?.([{ opacity: 0 }, { opacity: 1 }], 250);
  };
  image.addEventListener("load", done, { once: true });
  image.addEventListener("error", done, { once: true });
});

// Resposta imediata ao toque (ativa o :active no iPhone)
document.addEventListener("touchstart", () => {}, { passive: true });

// Máscara do telefone enquanto digita
function maskPhone(value) {
  let d = value.replace(/\D/g, "").replace(/^0+/, "");
  if (d.startsWith("55") && d.length >= 12) d = d.slice(2);
  if (d.length > 11) return value;
  if (d.length <= 2) return d;
  const rest = d.slice(2);
  if (rest.length <= 4) return `(${d.slice(0, 2)}) ${rest}`;
  const cut = rest.length === 9 ? 5 : 4;
  return `(${d.slice(0, 2)}) ${rest.slice(0, cut)}-${rest.slice(cut)}`;
}
document.querySelector("#contact-phone").addEventListener("input", (event) => {
  const field = event.target;
  if (field.selectionStart === field.value.length) field.value = maskPhone(field.value);
});

// Preenche e duplica o conteúdo para o loop do carrossel no desktop.
if (!window.matchMedia("(max-width: 720px)").matches) {
  const ticker = document.querySelector(".ticker");
  const track = ticker.querySelector(".ticker-track");
  const originalItems = [...track.children].map((item) => item.cloneNode(true));
  let resizeTimer;

  const setupTicker = () => {
    track.replaceChildren(...originalItems.map((item) => item.cloneNode(true)));
    while (track.scrollWidth < ticker.clientWidth) {
      originalItems.forEach((item) => track.append(item.cloneNode(true)));
    }
    [...track.children].forEach((item) => track.append(item.cloneNode(true)));
  };

  setupTicker();
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(setupTicker, 120);
  });
}

// Ajustes só para celular
if (window.matchMedia("(max-width: 720px)").matches) {
  const track = document.querySelector(".ticker-track");
  track.append(...[...track.children].map((item) => item.cloneNode(true)));

  // Arrastar o dedo troca a foto
  document.querySelectorAll(".category-image").forEach((frame) => {
    const next = frame.querySelector(".slideshow-next");
    const previous = frame.querySelector(".slideshow-previous");
    if (!next) return;
    let startX = 0;
    frame.addEventListener("touchstart", (event) => { startX = event.touches[0].clientX; }, { passive: true });
    frame.addEventListener("touchend", (event) => {
      const distance = event.changedTouches[0].clientX - startX;
      if (Math.abs(distance) > 40) (distance < 0 ? next : previous).click();
    }, { passive: true });
  });

  // Tocar na foto do catálogo amplia
  document.querySelectorAll(".product-photo img").forEach((image) => {
    image.addEventListener("click", () => {
      imageLightboxImage.src = image.currentSrc || image.src;
      imageLightboxImage.alt = image.alt;
      imageLightboxReturnFocusTarget = null;
      imageLightbox.showModal();
    });
  });
}
