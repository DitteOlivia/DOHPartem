const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const featuredWorks = document.querySelector(".featured-works-grid");
const homePrints = document.querySelector(".home-prints");
const aboutBanner = document.querySelector(".home-about-banner");
const homeInstagram = document.querySelector(".home-instagram");
const heroHeading = document.querySelector(
  ".hero h1, .behind-title, .paintings-intro h1, .contact-hero h1"
);

if (!reduceMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  featuredWorks?.classList.add("animate-on-scroll");
  homePrints?.classList.add("animate-on-scroll");
  aboutBanner?.classList.add("animate-on-scroll");
  homeInstagram?.classList.add("animate-on-scroll");

  document
    .querySelectorAll(
      ".featured-works-grid img, .home-prints-image, .home-about-banner, .home-instagram"
    )
    .forEach((element) => observer.observe(element));
}

if (heroHeading && !reduceMotion.matches) {
  const lines = [...heroHeading.querySelectorAll(":scope > span")];
  const originalText = lines.map((line) => line.textContent.trim());
  let delay = 220;

  heroHeading.setAttribute("aria-label", originalText.join(" "));

  lines.forEach((line, index) => {
    line.textContent = "";
    line.setAttribute("aria-hidden", "true");

    for (const character of originalText[index]) {
      const letter = document.createElement("span");
      letter.textContent = character;
      letter.style.opacity = "0";
      line.append(letter);

      window.setTimeout(() => {
        letter.style.removeProperty("opacity");
      }, delay);

      delay += 55;
    }
  });

  window.setTimeout(() => {
    lines.forEach((line, index) => {
      line.textContent = originalText[index];
      line.removeAttribute("aria-hidden");
    });

    heroHeading.removeAttribute("aria-label");
  }, delay);
}

const footerLogo = document.querySelector('.footer-brand[href="#top"]');
const pageTop = document.querySelector("#top");

footerLogo?.addEventListener("click", (event) => {
  if (
    !pageTop ||
    reduceMotion.matches ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  event.preventDefault();

  const startY = window.scrollY;
  const duration = 1300;
  const startTime = performance.now();

  function scrollToTop(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = progress * progress * (3 - 2 * progress);

    window.scrollTo({
      top: startY * (1 - eased),
      behavior: "instant"
    });

    if (progress < 1) {
      window.requestAnimationFrame(scrollToTop);
    } else {
      pageTop.focus({ preventScroll: true });
    }
  }

  window.requestAnimationFrame(scrollToTop);
});

const paintingLightbox = document.querySelector(".painting-lightbox");

if (paintingLightbox) {
  const previewImage = paintingLightbox.querySelector(".painting-lightbox-image");
  const previewCaption = paintingLightbox.querySelector(".painting-lightbox-caption");
  const closePreview = paintingLightbox.querySelector(".painting-lightbox-close");
  let activePaintingButton;

  document.querySelectorAll(".painting-open").forEach((button) => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      const caption = button.closest(".painting").querySelector("figcaption");

      previewImage.src = image.currentSrc || image.src;
      previewImage.alt = image.alt;
      previewCaption.textContent = [...caption.children]
        .map((item) => item.textContent.trim())
        .join(" · ");

      activePaintingButton = button;
      paintingLightbox.showModal();
    });
  });

  closePreview.addEventListener("click", () => paintingLightbox.close());

  paintingLightbox.addEventListener("click", (event) => {
    if (event.target === paintingLightbox) {
      paintingLightbox.close();
    }
  });

  paintingLightbox.addEventListener("close", () => {
    activePaintingButton?.focus({ preventScroll: true });
  });
}

const contactForm = document.querySelector(".contact-form");

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const fields = new FormData(contactForm);
  const subject = "Website enquiry | DOHPartem";
  const body = [
    `Name: ${fields.get("name")}`,
    `Email: ${fields.get("email")}`,
    "",
    fields.get("message"),
  ].join("\r\n");

  const address = contactForm.getAttribute("action");
  window.location.href =
    `${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

const mobileMenuButton = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector("#main-nav");

if (mobileMenuButton && mainNavigation) {
  const menuHeader = mobileMenuButton.closest(".site-header");
  const mobileViewport = window.matchMedia("(max-width: 760px)");
  const pageContent = document.querySelectorAll("body > main, body > .site-footer");

  function setMobileMenu(open) {
    if (open) {
      const headerBottom = menuHeader.getBoundingClientRect().bottom;
      menuHeader.style.setProperty("--mobile-menu-top", `${headerBottom}px`);
    }

    mobileMenuButton.setAttribute("aria-expanded", String(open));
    mobileMenuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");

    mainNavigation.inert = mobileViewport.matches && !open;
    pageContent.forEach((element) => {
      element.inert = open;
    });
  }

  mobileMenuButton.addEventListener("click", () => {
    const isOpen = mobileMenuButton.getAttribute("aria-expanded") === "true";
    setMobileMenu(!isOpen);
  });

  mainNavigation.addEventListener("click", (event) => {
    if (mobileViewport.matches && event.target.closest("a")) {
      setMobileMenu(false);
    }
  });

  menuHeader.addEventListener("keydown", (event) => {
    const isOpen = mobileMenuButton.getAttribute("aria-expanded") === "true";

    if (event.key === "Escape" && isOpen) {
      setMobileMenu(false);
      mobileMenuButton.focus();
    }
  });

  mobileViewport.addEventListener("change", () => setMobileMenu(false));
  setMobileMenu(false);
  menuHeader.classList.add("menu-ready");
}

const featuredCarousel = document.querySelector(".featured-carousel-track");
const featuredSlides = featuredCarousel?.querySelectorAll("img");
const featuredDots = document.querySelectorAll(".featured-carousel-dots button");

if (featuredCarousel && featuredSlides.length > 1 && featuredDots.length) {
  function slideOffset(slide) {
    return slide.offsetLeft - featuredSlides[0].offsetLeft;
  }

  function updateFeaturedDots() {
    const slideStep = slideOffset(featuredSlides[1]);

    if (slideStep <= 0) return;

    const activeIndex = Math.round(featuredCarousel.scrollLeft / slideStep);

    featuredDots.forEach((dot, index) => {
      dot.setAttribute("aria-current", String(index === activeIndex));
    });
  }

  featuredDots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      featuredCarousel.scrollTo({
        left: slideOffset(featuredSlides[index]),
        behavior: reduceMotion.matches ? "instant" : "smooth"
      });
    });
  });

  featuredCarousel.addEventListener("scroll", updateFeaturedDots, { passive: true });
  featuredCarousel.closest(".featured-works-grid").classList.add("carousel-ready");
  updateFeaturedDots();
}