document.addEventListener('DOMContentLoaded', () => {

  // --- MOBILE NAV MENU TOGGLE ---
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      mainNav.classList.toggle('open');
      menuToggle.classList.toggle('active');
    });

    // Close mobile nav when clicking a link
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        menuToggle.classList.remove('active');
      });
    });
  }

  // --- SCROLL PROGRESS BAR ---
  const progressBar = document.getElementById('progressBar');
  window.addEventListener('scroll', () => {
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if (progressBar) {
      progressBar.style.width = scrolled + '%';
    }
  });

  // --- SHRINKING HEADER FALLBACK FOR OLDER BROWSERS ---
  if (!CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')) {
    const header = document.getElementById('siteHeader');
    const scrollDistance = 120;
    const initialHeight = 90;
    const finalHeight = 70;

    window.addEventListener('scroll', () => {
      if (header) {
        const scrollY = window.scrollY;
        const scrollPercent = Math.min(1, scrollY / scrollDistance);
        const newHeight = initialHeight - (initialHeight - finalHeight) * scrollPercent;
        header.style.height = `${newHeight}px`;

        if (scrollY > 50) {
          header.style.background = 'rgba(7, 7, 11, 0.95)';
          header.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.4)';
        } else {
          header.style.background = 'rgba(7, 7, 11, 0.7)';
          header.style.boxShadow = 'none';
        }
      }
    });
  }

  // --- SCROLL REVEAL (INTERSECTION OBSERVER) ---
  const revealElements = document.querySelectorAll('.scroll-reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // Animates only once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // --- STATS DYNAMIC NUMBERS COUNT-UP ---
  const counterElements = document.querySelectorAll('.counter');
  
  const animateCounter = (element, start, end, duration) => {
    let startTimestamp = null;
    const targetString = element.getAttribute('data-target');
    const isFloat = targetString.includes('.');

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing function (outQuad)
      const easeProgress = progress * (2 - progress);
      const currentVal = easeProgress * (end - start) + start;
      
      if (isFloat) {
        element.innerHTML = currentVal.toFixed(1);
      } else {
        element.innerHTML = Math.floor(currentVal);
      }
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        element.innerHTML = targetString; // Set final text explicitly to preserve structure
      }
    };
    
    window.requestAnimationFrame(step);
  };

  const statsSection = document.getElementById('stats');
  let statsAnimated = false;

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !statsAnimated) {
        counterElements.forEach(el => {
          const target = parseFloat(el.getAttribute('data-target'));
          animateCounter(el, 0, target, 2000);
        });
        statsAnimated = true;
      }
    });
  }, {
    threshold: 0.15
  });

  if (statsSection) {
    statsObserver.observe(statsSection);
  }

  // --- BENTO CARD MOUSE MOVE GLOW EFFECT ---
  const bentoCards = document.querySelectorAll('.bento-card');
  bentoCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${y}px`);
    });
  });

  // --- THEME SWAPPER (LIGHT / DARK) ---
  const themeSwitch = document.getElementById('themeSwitch');
  if (themeSwitch) {
    themeSwitch.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark-theme');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  // --- BOOKING FORM SUBMIT TO EMAIL ---
  const bookingForm = document.getElementById('bookingForm');
  const successMessage = document.getElementById('successMessage');
  const btnResetForm = document.getElementById('btnResetForm');

  if (bookingForm && successMessage) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const submitSpan = submitBtn.querySelector('span');
      const originalText = submitSpan.innerHTML;
      
      submitBtn.disabled = true;
      submitSpan.innerHTML = 'Skickar förfrågan...';

      // Gather form fields
      const name = document.getElementById('formName').value;
      const school = document.getElementById('formSchool').value;
      const email = document.getElementById('formEmail').value;
      const phone = document.getElementById('formPhone').value || 'Ej angivet';
      const formatSelect = document.getElementById('formFormat');
      const format = formatSelect.options[formatSelect.selectedIndex].text;
      const message = document.getElementById('formMessage').value || 'Inget meddelande angivet';
      const honey = bookingForm.querySelector('input[name="_honey"]')?.value || '';

      const formData = {
        name: name,
        school: school,
        email: email,
        phone: phone,
        format: format,
        message: message,
        _honey: honey,
        _subject: `Ny bokningsförfrågan från ${name} (${school})`
      };

      // Submit via FormSubmit AJAX API
      fetch('https://formsubmit.co/ajax/rasmuswahlgren.msc@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      .then(response => response.json())
      .then(data => {
        if (data.success === "true" || data.success === true) {
          bookingForm.classList.add('hidden');
          successMessage.classList.remove('hidden');
        } else {
          alert('Det uppstod ett fel vid inskickandet. Vänligen kontakta mig direkt på rasmuswahlgren.msc@gmail.com');
        }
      })
      .catch(error => {
        console.error('Error submitting form:', error);
        alert('Det uppstod ett nätverksfel. Vänligen kontakta mig direkt på rasmuswahlgren.msc@gmail.com');
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitSpan.innerHTML = originalText;
      });
    });

    if (btnResetForm) {
      btnResetForm.addEventListener('click', () => {
        bookingForm.reset();
        bookingForm.classList.remove('hidden');
        successMessage.classList.add('hidden');
      });
    }
  }

});
