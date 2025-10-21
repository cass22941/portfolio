// ============================
// 🌐 Smooth scrolling
// ============================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

// ============================
// 🧭 Navbar scroll background change
// ============================
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (window.scrollY > 50) {
    navbar.style.backgroundColor = 'rgba(10, 10, 10, 0.98)';
  } else {
    navbar.style.backgroundColor = 'rgba(10, 10, 10, 0.96)';
  }
});

// ============================
// 📱 Mobile navigation toggle
// ============================
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

// ============================
// ✉️ Contact form submission
// ============================
const contactForm = document.querySelector('#contactForm');
const formStatus = document.querySelector('#formStatus');

// Detect environment (local or production)
const API_BASE = window.location.hostname === "localhost"
  ? "http://localhost:5000"
  : ""; // when deployed, same domain

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const name = document.querySelector('#name').value.trim();
    const email = document.querySelector('#email').value.trim();
    const message = document.querySelector('#message').value.trim();

    if (!name || !email || !message) {
      formStatus.textContent = "⚠️ Please fill in all fields.";
      formStatus.style.color = "orange";
      return;
    }

    // Disable button & show loading
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    formStatus.textContent = "";

    try {
      const response = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      // Parse JSON safely
      let data;
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("Server returned non-JSON response:\n" + text);
      }

      if (response.ok && data.success) {
        formStatus.textContent = "✅ Message sent successfully!";
        formStatus.style.color = "lightgreen";
        contactForm.reset();
      } else {
        formStatus.textContent = "❌ " + (data.error || "Failed to send message.");
        formStatus.style.color = "red";
      }
    } catch (error) {
      console.error("Error sending message:", error);
      formStatus.textContent = "⚠️ Could not connect to the server.";
      formStatus.style.color = "orange";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send Message";
    }
  });
}
// ============================
(function () {
  // If browser supports native lazy loading, do nothing.
  if ('loading' in HTMLImageElement.prototype) return;

 if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.classList.remove('lazy');
        observer.unobserve(img);
      });
    }, { rootMargin: '200px' });

    lazyImages.forEach(img => io.observe(img));
  } else {
    // Fallback: load all immediately
    lazyImages.forEach(img => {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
      img.classList.remove('lazy');
    });
  }
})();