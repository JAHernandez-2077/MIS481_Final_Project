
document.addEventListener("DOMContentLoaded", () => {

  // ========================================
  // Mobile Navigation
  // ========================================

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

  // ========================================
  // Menu Category Navigation
  // ========================================

  const categoryLinks = [
    ...document.querySelectorAll(".category-nav a")
  ];

  if (categoryLinks.length) {
    const categories = categoryLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter((category) => category instanceof HTMLElement);

    const observer = new IntersectionObserver((entries) => {
      const visibleCategory = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) =>
          second.intersectionRatio - first.intersectionRatio
        )[0];

      if (!visibleCategory) return;

      categoryLinks.forEach((link) => {
        const isCurrent =
          link.hash === `#${visibleCategory.target.id}`;

        link.classList.toggle("active", isCurrent);

        if (isCurrent) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });

    }, {
      rootMargin: "-25% 0px -60% 0px",
      threshold: [0, 0.1, 0.5]
    });

    categories.forEach((category) =>
      observer.observe(category)
    );
  }

  // ========================================
  // Gallery Cursor Hover Banner
  // ========================================

  const galleryItems = document.querySelectorAll(
    ".gallery-photo[data-name]"
  );

  if (galleryItems.length) {

    const galleryTooltip = document.createElement("div");
    galleryTooltip.className = "gallery-tooltip";
    galleryTooltip.setAttribute("aria-hidden", "true");

    document.body.appendChild(galleryTooltip);

    // Display Banner Beside Cursor

    function showTooltip(event, item) {

      if (document.querySelector(".lightbox[open]")) {
        hideTooltip();
        return;
      }

      galleryTooltip.textContent = item.dataset.name;
      galleryTooltip.style.display = "block";

      const offset = 16;
      const margin = 8;

      let left = event.clientX + offset;
      let top = event.clientY + 8;

      // Move Banner Left if Near Screen Edge

      if (
        left + galleryTooltip.offsetWidth >
        window.innerWidth - margin
      ) {
        left =
          event.clientX -
          galleryTooltip.offsetWidth -
          offset;
      }

      // Keep Banner Inside Browser Window

      left = Math.max(margin, left);

      top = Math.max(margin, Math.min(
        top,
        window.innerHeight -
        galleryTooltip.offsetHeight -
        margin
      ));

      galleryTooltip.style.left = `${left}px`;
      galleryTooltip.style.top = `${top}px`;
    }

    // Hide Banner

    function hideTooltip() {
      galleryTooltip.style.display = "none";
    }

    // Gallery Hover Events

    galleryItems.forEach((item) => {

      item.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") {
          showTooltip(event, item);
        }
      });

      item.addEventListener("pointermove", (event) => {
        if (event.pointerType === "mouse") {
          showTooltip(event, item);
        }
      });

      item.addEventListener("pointerleave", hideTooltip);

      item.addEventListener("click", hideTooltip);

    });

    window.addEventListener("scroll", hideTooltip);
    window.addEventListener("resize", hideTooltip);
    window.addEventListener("blur", hideTooltip);
  }

  // ========================================
  // Enhanced Gallery Lightbox
  // ========================================

  const photos = [
    ...document.querySelectorAll(".gallery-photo")
  ];

  const lightbox = document.querySelector(".lightbox");

  const lightboxImage = lightbox?.querySelector("img");

  const lightboxClose =
    lightbox?.querySelector(".lightbox-close");

  const lightboxPrev =
    lightbox?.querySelector(".lightbox-prev");

  const lightboxNext =
    lightbox?.querySelector(".lightbox-next");

  const lightboxCaption =
    lightbox?.querySelector(".lightbox-caption");

  const lightboxCounter =
    lightbox?.querySelector(".lightbox-counter");

  if (
    lightbox instanceof HTMLDialogElement &&
    lightboxImage instanceof HTMLImageElement &&
    photos.length > 0
  ) {

    let currentIndex = 0;
    let touchStartX = 0;
    let touchStartY = 0;

    // Display Selected Image

    function showImage(index) {

      currentIndex =
        (index + photos.length) % photos.length;

      const photo = photos[currentIndex];
      const thumbnail = photo.querySelector("img");
      const fullImage = photo.getAttribute("data-full-image");

      if (
        !fullImage ||
        !(thumbnail instanceof HTMLImageElement)
      ) return;

      lightboxImage.src = fullImage;
      lightboxImage.alt = thumbnail.alt;

      // Update Food Name

      if (lightboxCaption) {
        lightboxCaption.textContent =
          photo.dataset.name || thumbnail.alt;
      }

      // Update Image Counter

      if (lightboxCounter) {
        lightboxCounter.textContent =
          `${currentIndex + 1} / ${photos.length}`;
      }
    }

    // Open Selected Image

    photos.forEach((photo, index) => {

      photo.addEventListener("click", () => {

        showImage(index);

        if (!lightbox.open) {
          lightbox.showModal();
        }

      });

    });

    // Previous Image Button

    lightboxPrev?.addEventListener("click", () => {
      showImage(currentIndex - 1);
    });

    // Next Image Button

    lightboxNext?.addEventListener("click", () => {
      showImage(currentIndex + 1);
    });

    // Clickable X Close Button

    lightboxClose?.addEventListener("click", () => {
      lightbox.close();
    });

    // Close When Clicking Outside the Image

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });

    // Keyboard Navigation

    document.addEventListener("keydown", (event) => {

      if (!lightbox.open) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showImage(currentIndex - 1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        showImage(currentIndex + 1);
      }

      if (event.key === "Escape") {
        event.preventDefault();
        lightbox.close();
      }

    });

    // ========================================
    // Mobile Swipe Navigation
    // ========================================

    lightboxImage.addEventListener("touchstart", (event) => {

      touchStartX = event.changedTouches[0].clientX;
      touchStartY = event.changedTouches[0].clientY;

    }, { passive: true });

    lightboxImage.addEventListener("touchend", (event) => {

      const touchEndX = event.changedTouches[0].clientX;
      const touchEndY = event.changedTouches[0].clientY;

      const differenceX = touchStartX - touchEndX;
      const differenceY = touchStartY - touchEndY;

      if (
        Math.abs(differenceX) > 50 &&
        Math.abs(differenceX) > Math.abs(differenceY)
      ) {

        if (differenceX > 0) {
          showImage(currentIndex + 1);
        } else {
          showImage(currentIndex - 1);
        }

      }

    }, { passive: true });

  }

});
