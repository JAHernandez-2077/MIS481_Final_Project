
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

    categories.forEach((category) => observer.observe(category));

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

    function showTooltip(event, item) {

      if (
        document.querySelector(".lightbox[open]") ||
        document.querySelector(".reservation-dialog[open]")
      ) {
        hideTooltip();
        return;
      }

      galleryTooltip.textContent = item.dataset.name;
      galleryTooltip.style.display = "block";

      const offset = 16;
      const margin = 8;

      let left = event.clientX + offset;
      let top = event.clientY + 8;

      // Keep banner inside browser window

      if (
        left + galleryTooltip.offsetWidth >
        window.innerWidth - margin
      ) {
        left =
          event.clientX -
          galleryTooltip.offsetWidth -
          offset;
      }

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

    function hideTooltip() {
      galleryTooltip.style.display = "none";
    }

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

    // Close Button

    lightboxClose?.addEventListener("click", () => {
      lightbox.close();
    });

    // Click Outside to Close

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


// ========================================
// Pho Real Reservation System
// Academic Demonstration Only
// ========================================

document.addEventListener("DOMContentLoaded", () => {

  const reservationButtons = document.querySelectorAll(
    ".reservation-trigger"
  );

  if (!reservationButtons.length) return;

  // ========================================
  // Create Reservation Dialog
  // ========================================

  const reservationDialog = document.createElement("dialog");

  reservationDialog.className = "reservation-dialog";

  reservationDialog.setAttribute(
    "aria-labelledby",
    "reservation-title"
  );

  reservationDialog.innerHTML = `

    <div class="reservation-header">

      <button class="reservation-close"
              type="button"
              aria-label="Close reservation">
        &times;
      </button>

      <p class="eyebrow">Plan your next visit</p>

      <h2 id="reservation-title">Find a table.</h2>

      <p>Good food, good company, and a table for everyone.</p>

    </div>

    <div class="reservation-content">

      <div class="reservation-demo-notice">
        Academic demonstration only.
        This feature does not make real reservations
        or collect personal information.
      </div>

      <form id="reservation-search-form">

        <div class="reservation-field">

          <label for="reservation-party">Party size</label>

          <select id="reservation-party" required>
            <option value="1">1 person</option>
            <option value="2" selected>2 people</option>
            <option value="3">3 people</option>
            <option value="4">4 people</option>
            <option value="5">5 people</option>
            <option value="6">6 people</option>
            <option value="7">7 people</option>
            <option value="8">8 people</option>
          </select>

        </div>

        <!-- Reservation Date -->

        <div class="reservation-field">

          <label for="reservation-date">Date</label>

          <input id="reservation-date"
                 type="date"
                 lang="en-US"
                 required>

        </div>

        <!-- Reservation Times -->

        <div class="reservation-grid">

          <div class="reservation-field">

            <label for="reservation-start">
              Start time
            </label>

            <select id="reservation-start"
                    required></select>

          </div>

          <div class="reservation-field">

            <label for="reservation-end">
              End time
            </label>

            <select id="reservation-end"
                    required></select>

          </div>

        </div>

        <p class="reservation-hours">
          Business hours: 9:00 AM – 9:00 PM (Pacific Time)
          <br>
          Maximum party size: 8 people
        </p>

        <button class="button button-dark reservation-submit"
                id="reservation-search-button"
                type="submit">
          Find a Table
        </button>

      </form>

      <div class="reservation-result"
           id="reservation-result"
           role="status"
           hidden>
      </div>

      <!-- Table Availability Alerts -->

      <section class="reservation-alert-section"
               id="reservation-alert-section"
               hidden>

        <p class="eyebrow">Stay updated</p>

        <h3>Table availability alerts</h3>

        <p class="reservation-description">
          Try the notification feature for a table
          during your desired time.
          No actual notifications will be sent.
        </p>

        <div class="reservation-demo-notice">
          Sample diner information is provided.
          Personal information fields are disabled
          for this academic project.
        </div>

        <form id="reservation-alert-form">

          <!-- Disabled Personal Information -->

          <fieldset disabled>

            <legend>Diner details</legend>

            <div class="reservation-grid">

              <div class="reservation-field">

                <label for="diner-first-name">
                  First name
                </label>

                <input id="diner-first-name"
                       type="text"
                       value="Sample"
                       disabled>

              </div>

              <div class="reservation-field">

                <label for="diner-last-name">
                  Last name
                </label>

                <input id="diner-last-name"
                       type="text"
                       value="Diner"
                       disabled>

              </div>

            </div>

            <div class="reservation-field">

              <label for="diner-phone">
                Phone number
              </label>

              <div class="reservation-phone">

                <span class="reservation-country-code">
                  US +1
                </span>

                <input id="diner-phone"
                       type="tel"
                       value="202-555-0100"
                       disabled>

              </div>

            </div>

            <div class="reservation-field">

              <label for="diner-email">
                Email address
              </label>

              <input id="diner-email"
                     type="email"
                     value="diner@example.com"
                     disabled>

            </div>

          </fieldset>

          <!-- Notification Preferences -->

          <fieldset>

            <legend>Alert updates</legend>

            <label class="reservation-radio">

              <input type="radio"
                     name="alert-method"
                     value="email"
                     checked>

              Receive email updates only

            </label>

            <label class="reservation-radio">

              <input type="radio"
                     name="alert-method"
                     value="both">

              Receive email and SMS updates

            </label>

          </fieldset>

          <button class="button reservation-submit"
                  type="submit">
            Set Alert
          </button>

        </form>

        <div class="reservation-result"
             id="reservation-alert-result"
             role="status"
             hidden>
        </div>

      </section>

      <p class="reservation-disclaimer">
        MIS 481 academic demonstration.
        No reservations, personal data, emails,
        or text messages are transmitted or stored.
      </p>

    </div>

  `;

  document.body.appendChild(reservationDialog);

  // ========================================
  // Reservation Elements
  // ========================================

  const searchForm = document.getElementById(
    "reservation-search-form"
  );

  const partySize = document.getElementById(
    "reservation-party"
  );

  const reservationDate = document.getElementById(
    "reservation-date"
  );

  const startTime = document.getElementById(
    "reservation-start"
  );

  const endTime = document.getElementById(
    "reservation-end"
  );

  const searchButton = document.getElementById(
    "reservation-search-button"
  );

  const reservationResult = document.getElementById(
    "reservation-result"
  );

  const alertSection = document.getElementById(
    "reservation-alert-section"
  );

  const alertForm = document.getElementById(
    "reservation-alert-form"
  );

  const alertResult = document.getElementById(
    "reservation-alert-result"
  );

  const closeButton = reservationDialog.querySelector(
    ".reservation-close"
  );

  let validSearch = false;

  // ========================================
  // Restaurant Date and Time
  // ========================================

  function getRestaurantTime() {

    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());

    const values = Object.fromEntries(
      parts.map((part) => [part.type, part.value])
    );

    return {
      date: `${values.year}-${values.month}-${values.day}`,
      minutes:
        Number(values.hour) * 60 +
        Number(values.minute)
    };

  }

  // ========================================
  // Format Time as AM / PM
  // ========================================

  function formatTime(minutes) {

    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;

    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;

  }

  // ========================================
  // Reset Previous Search Results
  // ========================================

  function resetResults() {

    validSearch = false;

    reservationResult.hidden = true;
    alertSection.hidden = true;
    alertResult.hidden = true;

  }

  // ========================================
  // Generate End Times
  // ========================================

  function updateEndTimes() {

    const previousEnd = endTime.value;

    endTime.innerHTML = "";

    if (
      startTime.value === "" ||
      !reservationDate.validity.valid
    ) {

      endTime.add(
        new Option("Select a valid start time", "")
      );

      endTime.disabled = true;
      searchButton.disabled = true;

      return;

    }

    const selectedStart = Number(startTime.value);

    const closingTime = 21 * 60;

    for (
      let minutes = selectedStart + 30;
      minutes <= closingTime;
      minutes += 30
    ) {

      endTime.add(
        new Option(formatTime(minutes), minutes)
      );

    }

    if (
      [...endTime.options].some(
        (option) => option.value === previousEnd
      )
    ) {

      endTime.value = previousEnd;

    }

    endTime.disabled = !endTime.options.length;
    searchButton.disabled = !endTime.options.length;

  }

  // ========================================
  // Generate Start Times
  // ========================================

  function updateStartTimes() {

    const current = getRestaurantTime();

    const previousStart = startTime.value;

    startTime.innerHTML = "";

    const openingTime = 9 * 60;
    const lastStartTime = 20 * 60 + 30;

    let earliestTime = openingTime;

    // Validate Selected Date

    if (
      !reservationDate.value ||
      !reservationDate.validity.valid ||
      reservationDate.value < current.date
    ) {

      startTime.add(
        new Option("Select a valid date", "")
      );

      startTime.disabled = true;

      updateEndTimes();

      return;

    }

    // Prevent Selecting Past Times Today

    if (reservationDate.value === current.date) {

      earliestTime = Math.max(
        openingTime,
        Math.ceil((current.minutes + 1) / 30) * 30
      );

    }

    for (
      let minutes = earliestTime;
      minutes <= lastStartTime;
      minutes += 30
    ) {

      startTime.add(
        new Option(formatTime(minutes), minutes)
      );

    }

    if (!startTime.options.length) {

      startTime.add(
        new Option("No remaining times today", "")
      );

      startTime.disabled = true;

    } else {

      startTime.disabled = false;

      if (
        [...startTime.options].some(
          (option) => option.value === previousStart
        )
      ) {

        startTime.value = previousStart;

      }

    }

    updateEndTimes();

  }

  // ========================================
  // Live Reservation Date Synchronization
  // ========================================

  function syncReservationDate() {

    const current = getRestaurantTime();

    // Reset Previous Search Results

    resetResults();

    // Validate Date Without Interrupting Typing

    if (
      !reservationDate.value ||
      !reservationDate.validity.valid ||
      reservationDate.value < current.date
    ) {

      startTime.innerHTML = "";
      endTime.innerHTML = "";

      startTime.add(
        new Option("Select a valid date", "")
      );

      endTime.add(
        new Option("Select a valid start time", "")
      );

      startTime.disabled = true;
      endTime.disabled = true;
      searchButton.disabled = true;

      return;

    }

    updateStartTimes();

  }

  // ========================================
  // Manual Keyboard and Calendar Date Entry
  // ========================================

  // Update reservation times while typing.
  // Do not automatically open the calendar,
  // because it interrupts keyboard number entry.

  reservationDate.addEventListener(
    "input",
    syncReservationDate
  );

  // Update when a date is selected from the
  // browser's native calendar.

  // Synchronize the completed date with the native calendar

reservationDate.addEventListener("change", () => {

  if (
    reservationDate.value &&
    reservationDate.validity.valid
  ) {

    reservationDate.defaultValue = reservationDate.value;

  }

  syncReservationDate();

});
// Synchronize the date after manual keyboard entry

reservationDate.addEventListener("blur", () => {

  if (
    reservationDate.value &&
    reservationDate.validity.valid
  ) {

    reservationDate.defaultValue = reservationDate.value;

  }

});

  // ========================================
  // Calendar Keyboard Shortcut
  // ========================================

  reservationDate.addEventListener("keydown", (event) => {

    // Alt + Down Arrow opens the calendar.
    // Normal number entry remains uninterrupted.

    if (
      event.altKey &&
      event.key === "ArrowDown" &&
      typeof reservationDate.showPicker === "function"
    ) {

      try {

        reservationDate.showPicker();

        event.preventDefault();

      } catch {

        // Retain the browser's default behavior.

      }

    }

  });

  // ========================================
  // Reservation Selection Events
  // ========================================

  startTime.addEventListener("change", () => {

    updateEndTimes();
    resetResults();

  });

  endTime.addEventListener("change", resetResults);

  partySize.addEventListener("change", resetResults);

  // ========================================
  // Open Reservation Pop-up
  // ========================================

  reservationButtons.forEach((button) => {

    button.setAttribute("aria-haspopup", "dialog");

    button.addEventListener("click", () => {

      const current = getRestaurantTime();

      // Prevent Past Reservation Dates

      // Restrict reservations to the next five years

const [year, month, day] = current.date
  .split("-")
  .map(Number);

const maxYear = year + 5;

const maxDay = Math.min(
  day,
  new Date(maxYear, month, 0).getDate()
);

reservationDate.min = current.date;

reservationDate.max =
  `${maxYear}-${String(month).padStart(2, "0")}-${String(maxDay).padStart(2, "0")}`;

      // Default to Current Date

      if (
        !reservationDate.value ||
        !reservationDate.validity.valid ||
        reservationDate.value < current.date
      ) {

        reservationDate.value = current.date;

      }

      // Initialize Date and Available Times

      syncReservationDate();

      // Hide Gallery Tooltip

      const tooltip = document.querySelector(
        ".gallery-tooltip"
      );

      if (tooltip) {
        tooltip.style.display = "none";
      }

      // Close Mobile Navigation

      document.querySelector(".primary-nav")
        ?.classList.remove("open");

      document.querySelector(".nav-toggle")
        ?.setAttribute("aria-expanded", "false");

      // Open Reservation Dialog

      if (!reservationDialog.open) {

        reservationDialog.showModal();

      }

      reservationDialog.scrollTop = 0;

    });

  });

  // ========================================
  // Close Reservation Pop-up
  // ========================================

  closeButton.addEventListener("click", () => {

    reservationDialog.close();

  });

  reservationDialog.addEventListener("click", (event) => {

    if (event.target === reservationDialog) {

      reservationDialog.close();

    }

  });

  // ========================================
  // Simulated Table Search
  // ========================================

  searchForm.addEventListener("submit", (event) => {

    event.preventDefault();

    resetResults();

    const current = getRestaurantTime();

    const guests = Number(partySize.value);
    const start = Number(startTime.value);
    const end = Number(endTime.value);

    // Validate Party Size, Date and Business Hours

    if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > 8 ||
      !reservationDate.value ||
      !reservationDate.validity.valid ||
      reservationDate.value < current.date ||
      startTime.value === "" ||
      endTime.value === "" ||
      start < 540 ||
      start > 1230 ||
      end > 1260 ||
      end <= start ||
      start % 30 !== 0 ||
      end % 30 !== 0 ||
      (
        reservationDate.value === current.date &&
        start <= current.minutes
      )
    ) {

      reservationResult.textContent =
        "Please select a valid date, party size, and time within business hours.";

      reservationResult.hidden = false;

      return;

    }

    // Format Selected Date

    const selectedDate = new Date(
      reservationDate.value + "T12:00:00"
    ).toLocaleDateString("en-US", {

      month: "long",
      day: "numeric",
      year: "numeric"

    });

    const guestLabel =
      guests === 1 ? "guest" : "guests";

    // ========================================
    // Demonstration Availability Rule
    // ========================================

    // Larger parties and evening peak hours
    // simulate limited table availability.

    const limitedAvailability =
      guests > 6 ||
      (start < 1200 && end > 1080);

    const availabilityMessage = limitedAvailability

      ? "Demo result: No matching tables available. Try the availability alert below."

      : "Demo result: A matching table is available. This is not an actual booking.";

    reservationResult.innerHTML = `

      <strong>Reservation search result</strong>

      <p>
        ${guests} ${guestLabel}<br>
        ${selectedDate}<br>
        ${formatTime(start)} – ${formatTime(end)}
      </p>

      <p>${availabilityMessage}</p>

    `;

    validSearch = true;

    reservationResult.hidden = false;
    alertSection.hidden = false;

  });

  // ========================================
  // Simulated Availability Alert
  // ========================================

  alertForm.addEventListener("submit", (event) => {

    event.preventDefault();

    if (!validSearch) return;

    const selectedMethod = alertForm.querySelector(
      'input[name="alert-method"]:checked'
    );

    const notificationType =
      selectedMethod?.value === "both"
        ? "email and SMS"
        : "email";

    alertResult.innerHTML = `

      <strong>Demo alert successfully set.</strong>

      <p>
        Your demonstration ${notificationType}
        alert has been created for your selected
        party size, date, and time.
      </p>

      <p>
        No actual notifications will be sent.
        No personal information has been collected.
      </p>

    `;

    alertResult.hidden = false;

  });

  // Reset Alert Result When Preference Changes

  alertForm.querySelectorAll(
    'input[name="alert-method"]'
  ).forEach((radio) => {

    radio.addEventListener("change", () => {

      alertResult.hidden = true;

    });

  });

});
