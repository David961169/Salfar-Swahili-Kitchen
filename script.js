/* === UTILITY FUNCTIONS === */
const showError = (id, show) => {
    const el = document.getElementById(id);
    const input = el?.previousElementSibling;
    if (el && input) {
      el.classList.toggle('show', show);
      input.classList.toggle('error', show);
    }
  };

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => /^\+?[\d\s\-\(\)]{7,}$/.test(phone);

  /* === SLIDER CONTROLS WITH KEYBOARD SUPPORT === */
  const slider = document.getElementById("dishSlider");
  const slideLeft = document.getElementById("slideLeft");
  const slideRight = document.getElementById("slideRight");

  const updateSliderButtons = () => {
    if (!slider) return;
    const scrollLeft = slider.scrollLeft;
    const maxScroll = slider.scrollWidth - slider.clientWidth;
    slideLeft.disabled = scrollLeft <= 0;
    slideRight.disabled = scrollLeft >= maxScroll - 1;
  };

  if (slideRight) {
    slideRight.addEventListener("click", (e) => {
      e.preventDefault(); slider?.scrollBy({ left: 280, behavior: "smooth" });
    });
  }
  if (slideLeft) {
    slideLeft.addEventListener("click", (e) => {
      e.preventDefault();
      slider?.scrollBy({ left: -280, behavior: "smooth" });
    });
  }

  // Keyboard navigation for slider
  slider?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      slider.scrollBy({ left: 280, behavior: "smooth" });
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      slider.scrollBy({ left: -280, behavior: "smooth" });
    }
  });

  // Update buttons on scroll
  slider?.addEventListener("scroll", updateSliderButtons);
  window.addEventListener("load", updateSliderButtons);
  window.addEventListener("resize", updateSliderButtons);

  /* === HAMBURGER MENU WITH FOCUS TRAPPING === */
  const hamburger = document.getElementById("hamburger");
  const nav = document.getElementById("nav");
  let lastFocusedElement = null;

  const openMenu = () => {
    nav?.classList.add("show");
    hamburger?.classList.add("active");
    hamburger?.setAttribute("aria-expanded", "true");
    lastFocusedElement = document.activeElement;
    // Focus first nav link
    const firstLink = nav?.querySelector("a");
    firstLink?.focus();
  };

  const closeMenu = () => {
    nav?.classList.remove("show");
    hamburger?.classList.remove("active");
    hamburger?.setAttribute("aria-expanded", "false");
    // Restore focus
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  hamburger?.addEventListener("click", () => {
    const isExpanded = hamburger.getAttribute("aria-expanded") === "true";
    isExpanded ? closeMenu() : openMenu();
  });

  // Close menu when clicking a link
  nav?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav?.classList.contains("show")) {
      closeMenu();
      hamburger?.focus();
    }
  });

  // Focus trap for mobile menu
  nav?.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !nav?.classList.contains("show")) return;
    const focusable = nav.querySelectorAll('a[href], button:not([disabled])');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });

  /* === FADE-IN ON SCROLL === */
  const faders = document.querySelectorAll('.dish-card, .story-block, .gallery-grid img');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -30px 0px" });

  faders.forEach(el => observer.observe(el));

  /* === HERO ANIMATION ON LOAD === */
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.querySelectorAll('.hero-content h1, .hero-content p, .btn-primary, .btn-secondary')
        .forEach(el => el.classList.add('fade-in'));
    }, 200);
  });

  /* === FORM VALIDATION WITH INLINE MESSAGES === */
  const form = document.getElementById('reservationForm');

  // Real-time validation
  ['name', 'email', 'phone', 'date', 'time', 'guests'].forEach(field => {
    const input = document.getElementById(field);
    input?.addEventListener('blur', () => validateField(field));
    input?.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(field);
    });
  });

  const validateField = (field) => {
    const input = document.getElementById(field);
    const value = input?.value.trim();
    let isValid = true;

    switch (field) {
      case 'name': isValid = value.length >= 2; break;
      case 'email': isValid = validateEmail(value); break;
      case 'phone': isValid = validatePhone(value); break;
      case 'date':
        if (!value) isValid = false;
        else {
          const today = new Date(); today.setHours(0, 0, 0, 0);
          const selected = new Date(value); selected.setHours(0, 0, 0, 0);
          isValid = selected >= today;
        }
        break;
      case 'time': isValid = value && value >= '07:00' && value <= '23:00'; break;
      case 'guests':
        const num = parseInt(value);
        isValid = !isNaN(num) && num >= 1 && num <= 20;
        break;
    }

    showError(`${field}Error`, !isValid && value !== '');
    return isValid;
  };

  form?.addEventListener('submit', function (e) {
    e.preventDefault();

    let allValid = true;
    ['name', 'email', 'phone', 'date', 'time', 'guests'].forEach(field => {
      if (!validateField(field)) allValid = false;
    });
    if (!allValid) {
      // Focus first invalid field
      const firstError = form.querySelector('.error');
      firstError?.focus();
      return;
    }

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const guests = document.getElementById('guests').value;

    // Show success (in production, this would submit to backend)
    alert(`Asante, ${name}! 🎉\nTable for ${guests} on ${date} at ${time} confirmed.\nConfirmation sent to ${email}`);
    form.reset();
    // Hide any visible error messages
    form.querySelectorAll('.error-message.show').forEach(el => el.classList.remove('show'));
    form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  });

  // Set min date to today
  const dateInput = document.getElementById('date');
  if (dateInput) {
    dateInput.min = new Date().toISOString().split('T')[0];
  }

  /* === SMOOTH SCROLL === */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      e.preventDefault();
      const target = document.querySelector(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile menu if open
        if (nav?.classList.contains('show')) closeMenu();
      }
    });
  });

  /* === BACK TO TOP BUTTON === */
  const backToTop = document.getElementById('backToTop');
  const toggleBackToTop = () => {
    if (window.scrollY > 400) {
      backToTop?.classList.add('show');
    } else {
      backToTop?.classList.remove('show');
    }
  };
  window.addEventListener('scroll', toggleBackToTop);
  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* === LAZY LOADING FALLBACK FOR OLDER BROWSERS === */
  if ('loading' in HTMLImageElement.prototype) {
    // Native lazy loading supported
  } else {
    // Fallback: load images immediately
    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
      img.removeAttribute('loading');
    });
  }

  // === SIMPLE CART SYSTEM ===
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const updateCart = () => {
    localStorage.setItem("cart", JSON.stringify(cart));
  };

  document.querySelectorAll(".buy-btn").forEach(button => {
    button.addEventListener("click", () => {
      const name = button.getAttribute("data-name");
      const price = parseInt(button.getAttribute("data-price"));

      cart.push({ name, price });
      updateCart();

      alert(`${name} added to cart 🛒`);
    });
  });