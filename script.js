// Lightweight browser behavior for the static Pho Real HTML snapshot.
document.addEventListener("DOMContentLoaded", () => {
  const carousel = document.querySelector(".alice-carousel");
  if (carousel) {
    const slides = [...carousel.querySelectorAll(".alice-carousel__stage-item:not(.__cloned)")];
    const dots = [...carousel.querySelectorAll(".alice-carousel__dots-item")];
    let current = 0;

    const showSlide = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.style.display = i === current ? "inline-block" : "none";
      });
      dots.forEach((dot, i) => dot.classList.toggle("__active", i === current));
    };

    dots.forEach((dot, i) => dot.addEventListener("click", () => showSlide(i)));
    showSlide(0);
    setInterval(() => showSlide(current + 1), 5000);
  }

  const menuButton = document.querySelector("header button");
  const desktopNav = document.querySelector("header nav");
  if (menuButton && desktopNav) {
    const mobileNav = desktopNav.cloneNode(true);
    mobileNav.className = "mobile-nav";
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => mobileNav.classList.remove("open"));
    });
    document.querySelector("header").appendChild(mobileNav);
    menuButton.addEventListener("click", () => mobileNav.classList.toggle("open"));
  }
});
