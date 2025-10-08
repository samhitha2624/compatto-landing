function throttle(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Navigation elements
const nav = document.querySelector('.nav-pill');
const hamburger = document.querySelector('.hamburger');
const mobileNavOverlay = document.querySelector('.mobile-nav-overlay');
const allNavLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');

// Active navigation state
function setActiveNavLink(activeLink) {
  if (!activeLink) return;
  const linkText = activeLink.textContent.trim();
  allNavLinks.forEach(link => {
    link.classList.toggle('active', link.textContent.trim() === linkText);
  });
}

// Initialize first nav item as active
document.addEventListener('DOMContentLoaded', () => {
  const firstLink = document.querySelector('.nav-links a');
  if (firstLink) setActiveNavLink(firstLink);
});

// Nav link click handlers
allNavLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveNavLink(link);
    
    if (mobileNavOverlay?.classList.contains('active')) {
      toggleMobileMenu();
    }
    
    // Smooth scroll to section
    const href = link.getAttribute('href');
    const target = document.querySelector(href);
    if (target) {
      const navHeight = nav?.offsetHeight || 0;
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    }
  });
});

// Scroll effects for nav
let lastScrollY = 0;
const handleNavScroll = throttle(() => {
  if (!nav) return;
  const currentScrollY = window.scrollY || window.pageYOffset;
  nav.classList.toggle('scrolled', currentScrollY > 50);
  lastScrollY = currentScrollY;
}, 100);

window.addEventListener('scroll', handleNavScroll, { passive: true });

// Mobile menu toggle
function toggleMobileMenu() {
  if (!hamburger || !mobileNavOverlay) return;
  const isActive = hamburger.classList.toggle('active');
  mobileNavOverlay.classList.toggle('active');
  hamburger.setAttribute('aria-expanded', isActive);
  document.body.style.overflow = isActive ? 'hidden' : '';
}

hamburger?.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleMobileMenu();
});

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (mobileNavOverlay?.classList.contains('active') && 
      !hamburger?.contains(e.target) && 
      !document.querySelector('.mobile-nav')?.contains(e.target)) {
    toggleMobileMenu();
  }
});

// Close menu on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileNavOverlay?.classList.contains('active')) {
    toggleMobileMenu();
  }
});

// Close menu on resize
window.addEventListener('resize', throttle(() => {
  if (window.innerWidth > 768 && mobileNavOverlay?.classList.contains('active')) {
    toggleMobileMenu();
  }
}, 200));

// Button click handlers
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function() {
    const contactSection = document.querySelector('#contact');
    if (contactSection) {
      const navHeight = nav?.offsetHeight || 0;
      const targetPosition = contactSection.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    }
  });
});

// Prevent double-tap zoom on iOS
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouchEnd < 300) e.preventDefault();
  lastTouchEnd = now;
}, { passive: false });

// Intersection Observer for animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

document.querySelectorAll('.info-card, .why-card, .project-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(el);
});

 // Testimonial pagination functionality
    const testimonials = document.querySelectorAll('.testimonial');
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    const dotsContainer = document.getElementById('dotsContainer');
    const wrapper = document.querySelector('.testimonial-wrapper');
    let currentPage = 0;
    let testimonialsPerPage = 3;
    let autoPlayInterval;

    function updateTestimonialsPerPage() {
      if (window.innerWidth <= 768) {
        testimonialsPerPage = 1;
      } else if (window.innerWidth <= 1024) {
        testimonialsPerPage = 2;
      } else {
        testimonialsPerPage = 3;
      }
    }

    function getTotalPages() {
      return Math.ceil(testimonials.length / testimonialsPerPage);
    }

    function showTestimonialPage(pageIndex) {
      const startIndex = pageIndex * testimonialsPerPage;
      const endIndex = startIndex + testimonialsPerPage;
      
      testimonials.forEach((testimonial, i) => {
        if (i >= startIndex && i < endIndex) {
          testimonial.style.display = 'block';
          testimonial.style.opacity = '1';
          testimonial.style.transform = 'translateY(0)';
        } else {
          testimonial.style.display = 'none';
        }
      });
      
      // Update dots
      const dots = document.querySelectorAll('.dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === pageIndex);
      });
    }

    function createDots() {
      dotsContainer.innerHTML = '';
      const totalPages = getTotalPages();
      
      for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot';
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
          currentPage = i;
          showTestimonialPage(currentPage);
          resetAutoPlay();
        });
        dotsContainer.appendChild(dot);
      }
    }

    function nextTestimonial() {
      const totalPages = getTotalPages();
      currentPage = (currentPage + 1) % totalPages;
      showTestimonialPage(currentPage);
    }

    function prevTestimonial() {
      const totalPages = getTotalPages();
      currentPage = (currentPage - 1 + totalPages) % totalPages;
      showTestimonialPage(currentPage);
    }

    function startAutoPlay() {
      autoPlayInterval = setInterval(nextTestimonial, 9000);
    }

    function resetAutoPlay() {
      clearInterval(autoPlayInterval);
      startAutoPlay();
    }

    function initializeTestimonials() {
      updateTestimonialsPerPage();
      currentPage = 0;
      createDots();
      showTestimonialPage(currentPage);
      
      if (getTotalPages() > 1) {
        startAutoPlay();
      }
    }

    if (nextBtn && prevBtn && testimonials.length > 0) {
      nextBtn.addEventListener('click', () => {
        nextTestimonial();
        resetAutoPlay();
      });

      prevBtn.addEventListener('click', () => {
        prevTestimonial();
        resetAutoPlay();
      });

      // Keyboard navigation
      document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          prevTestimonial();
          resetAutoPlay();
        } else if (e.key === 'ArrowRight') {
          nextTestimonial();
          resetAutoPlay();
        }
      });

      // Touch swipe support
      let touchStartX = 0;
      let touchEndX = 0;
      
      if (wrapper) {
        wrapper.addEventListener('touchstart', (e) => {
          touchStartX = e.changedTouches[0].screenX;
        });

        wrapper.addEventListener('touchend', (e) => {
          touchEndX = e.changedTouches[0].screenX;
          handleSwipe();
        });
      }

      function handleSwipe() {
        if (touchEndX < touchStartX - 50) {
          nextTestimonial();
          resetAutoPlay();
        }
        if (touchEndX > touchStartX + 50) {
          prevTestimonial();
          resetAutoPlay();
        }
      }

      // Handle window resize
      window.addEventListener('resize', throttle(() => {
        initializeTestimonials();
      }, 300));

      // Initialize
      initializeTestimonials();
    }

// Gallery carousel for mobile
function initGalleryCarousel() {
  if (window.innerWidth > 768) return;
  
  const gallery = document.querySelector('.gallery');
  const carousel = document.querySelector('.gallery-carousel');
  const nav = document.querySelector('.gallery-nav');
  const strips = document.querySelectorAll('.gallery__strip__wrapper');
  
  if (!gallery || !carousel || !nav) return;
  
  // Hide strips and show carousel on mobile
  strips.forEach(strip => strip.style.display = 'none');
  carousel.style.display = 'flex';
  nav.style.display = 'flex';
  
  // Collect all photos
  const allPhotos = [];
  strips.forEach(strip => {
    const photos = strip.querySelectorAll('.photo');
    photos.forEach(photo => allPhotos.push(photo.cloneNode(true)));
  });
  
  // Clear and populate carousel
  carousel.innerHTML = '';
  allPhotos.forEach(photo => carousel.appendChild(photo));
  
  // Create navigation dots (4 dots for 4 strips)
  nav.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const dot = document.createElement('div');
    dot.className = 'gallery-nav-dot';
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => scrollToSection(i));
    nav.appendChild(dot);
  }
  
  function scrollToSection(index) {
    const photosPerSection = 4;
    const photoWidth = 300; // 280px + 20px gap
    const scrollPosition = index * photosPerSection * photoWidth;
    carousel.scrollTo({ left: scrollPosition, behavior: 'smooth' });
    
    // Update active dot
    document.querySelectorAll('.gallery-nav-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }
}

// Initialize gallery carousel on load and resize
if (document.querySelector('.gallery')) {
  window.addEventListener('load', initGalleryCarousel);
  window.addEventListener('resize', throttle(initGalleryCarousel, 300));
}