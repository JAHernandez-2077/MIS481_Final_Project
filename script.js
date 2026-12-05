document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".primary-nav");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement) {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  const categoryLinks = [...document.querySelectorAll(".category-nav a")];
  if (categoryLinks.length) {
    const categories = categoryLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter((category) => category instanceof HTMLElement);

    const observer = new IntersectionObserver((entries) => {
      const visibleCategory = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
      if (!visibleCategory) return;

      categoryLinks.forEach((link) => {
        const isCurrent = link.hash === `#${visibleCategory.target.id}`;
        link.classList.toggle("active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.1, 0.5] });

    categories.forEach((category) => observer.observe(category));
  }

  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = lightbox?.querySelector("img");
  const lightboxClose = lightbox?.querySelector(".lightbox-close");
  if (lightbox instanceof HTMLDialogElement && lightboxImage instanceof HTMLImageElement) {
    document.querySelectorAll(".gallery-photo").forEach((photo) => {
      photo.addEventListener("click", () => {
        const fullImage = photo.getAttribute("data-full-image");
        const thumbnail = photo.querySelector("img");
        if (!fullImage || !(thumbnail instanceof HTMLImageElement)) return;
        lightboxImage.src = fullImage;
        lightboxImage.alt = thumbnail.alt;
        lightbox.showModal();
      });
    });

    lightboxClose?.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });
  }
});
