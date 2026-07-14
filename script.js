// ============================================
// ESTUDIO JURÍDICO MAGNUM — script.js
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Menú hamburguesa (mobile) ---------- */
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('menu');
  const navbar = document.getElementById('navbar');

  const backdrop = document.createElement('div');
  backdrop.className = 'menu-backdrop';
  document.body.appendChild(backdrop);

  function openMenu(){
    menu.classList.add('open');
    hamburger.classList.add('open');
    backdrop.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu(){
    menu.classList.remove('open');
    hamburger.classList.remove('open');
    backdrop.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    menu.classList.contains('open') ? closeMenu() : openMenu();
  });

  backdrop.addEventListener('click', closeMenu);

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu();
  });

  /* ---------- Navbar con fondo al hacer scroll ---------- */
  function handleNavbarScroll(){
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  /* ---------- Botón "volver arriba" ---------- */
  const backToTop = document.getElementById('backToTop');

  function handleBackToTop(){
    if (window.scrollY > 500) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Scroll spy: resalta el link activo ---------- */
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('.menu a');

  function handleScrollSpy(){
    let current = '';
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  /* ---------- Un solo listener de scroll, throttled con rAF ---------- */
  let ticking = false;
  function onScroll(){
    if (!ticking) {
      window.requestAnimationFrame(() => {
        handleNavbarScroll();
        handleBackToTop();
        handleScrollSpy();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // estado inicial

  /* ---------- Validación y envío de formularios de contacto ---------- */
  // Reemplazá esta URL por tu propio endpoint de Formspree.
  // 1. Creá una cuenta gratis en https://formspree.io
  // 2. Creá un formulario nuevo, te va a dar una URL tipo https://formspree.io/f/xxxxxxxx
  // 3. Pegala acá abajo, reemplazando 'TU_FORM_ID'
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xbdnlple';

  const validators = {
    nombre: (v) => v.trim().length >= 2 ? '' : 'Ingresá tu nombre completo.',
    telefono: (v) => v.trim().length >= 6 ? '' : 'Ingresá un teléfono válido.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Ingresá un correo electrónico válido.',
    mensaje: (v) => v.trim().length >= 10 ? '' : 'Contanos un poco más sobre tu consulta (mínimo 10 caracteres).'
  };

  function validateField(field){
    const value = field.value;
    const group = field.closest('.form-group');
    const errorEl = group ? group.querySelector('.form-error') : null;
    const name = field.getAttribute('name');
    const message = validators[name] ? validators[name](value) : '';

    if (message) {
      field.classList.add('invalid');
      if (errorEl) errorEl.textContent = message;
      return false;
    } else {
      field.classList.remove('invalid');
      if (errorEl) errorEl.textContent = '';
      return true;
    }
  }

  function setupContactForm(form){
    const formStatus = form.querySelector('.form-status');
    const fieldNames = ['nombre', 'telefono', 'email', 'mensaje'];

    fieldNames.forEach(name => {
      const field = form.querySelector(`[name="${name}"]`);
      if (field) {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
          if (field.classList.contains('invalid')) validateField(field);
        });
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const fields = fieldNames.map(name => form.querySelector(`[name="${name}"]`)).filter(Boolean);
      const allValid = fields.map(validateField).every(Boolean);

      if (!allValid) {
        if (formStatus) {
          formStatus.textContent = 'Revisá los campos marcados en rojo.';
          formStatus.className = 'form-status error';
        }
        return;
      }

      const nombre = form.querySelector('[name="nombre"]').value.trim();
      const telefono = form.querySelector('[name="telefono"]').value.trim();
      const email = form.querySelector('[name="email"]').value.trim();
      const mensaje = form.querySelector('[name="mensaje"]').value.trim();

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      if (formStatus) {
        formStatus.textContent = 'Enviando tu consulta...';
        formStatus.className = 'form-status';
      }

      // Envía el email por Formspree (si el endpoint ya está configurado)
      if (!FORMSPREE_ENDPOINT.includes('TU_FORM_ID')) {
        try {
          await fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: new FormData(form)
          });
        } catch (err) {
          console.error('No se pudo enviar el email:', err);
        }
      }

      // Arma el mensaje para WhatsApp con los datos del formulario
      const texto = `Hola, mi nombre es ${nombre}.%0ATeléfono: ${telefono}%0AEmail: ${email}%0AConsulta: ${mensaje}`;
      const url = `https://wa.me/5493704051466?text=${texto}`;

      if (formStatus) {
        formStatus.textContent = 'Redirigiendo a WhatsApp...';
        formStatus.className = 'form-status success';
      }

      window.open(url, '_blank', 'noopener');
      form.reset();
      if (submitBtn) submitBtn.disabled = false;
    });
  }

  document.querySelectorAll('.contacto-form').forEach(setupContactForm);

  /* ---------- Acordeón de FAQ (Corresponsalía) ---------- */
  document.querySelectorAll('.faq-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isOpen));
      if (panel) panel.classList.toggle('open', !isOpen);
    });
  });

  /* ---------- Carrusel de Equipo: auto-scroll con pausa al tocar/deslizar ---------- */
  (function initEquipoAutoScroll(){
    const slider = document.querySelector('.equipo-slider');
    const track = document.querySelector('.equipo-track');
    if (!slider || !track) return;

    let paused = false;
    let resumeTimer;

    function pause(){
      paused = true;
      clearTimeout(resumeTimer);
    }

    function scheduleResume(){
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { paused = false; }, 2500);
    }

    ['pointerdown', 'touchstart', 'wheel'].forEach(evt => {
      slider.addEventListener(evt, () => { pause(); scheduleResume(); }, { passive: true });
    });

    function tick(){
      if (!paused && !document.hidden) {
        slider.scrollLeft += 0.6;
        const half = track.scrollWidth / 2;
        if (slider.scrollLeft >= half) {
          slider.scrollLeft -= half;
        }
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  })();

  /* ---------- Mazo de testimonios: swipe en mobile ---------- */
  (function initTestimoniosStack(){
    const grid = document.getElementById('testimoniosGrid');
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll('.testimonio-card'));
    if (cards.length < 2) return;

    let order = cards.map((_, i) => i); // order[0] = tarjeta al frente
    const mq = window.matchMedia('(max-width: 767px)');

    function layout(){
      if (!mq.matches) {
        cards.forEach(card => {
          card.style.transform = '';
          card.style.opacity = '';
          card.style.zIndex = '';
          card.style.pointerEvents = '';
        });
        return;
      }
      order.forEach((cardIndex, pos) => {
        const card = cards[cardIndex];
        if (pos === 0) {
          card.style.transform = 'translate(0, 0) scale(1) rotate(0deg)';
          card.style.opacity = '1';
          card.style.zIndex = '10';
          card.style.pointerEvents = 'auto';
        } else if (pos === 1) {
          card.style.transform = 'translate(0, 14px) scale(0.95) rotate(0deg)';
          card.style.opacity = '0.75';
          card.style.zIndex = '9';
          card.style.pointerEvents = 'none';
        } else {
          card.style.transform = 'translate(0, 14px) scale(0.9) rotate(0deg)';
          card.style.opacity = '0';
          card.style.zIndex = '1';
          card.style.pointerEvents = 'none';
        }
      });
    }

    function cycleForward(){
      const leavingCard = cards[order[0]];
      order.push(order.shift());

      // Reposicionar la tarjeta que se fue al fondo del mazo sin animar el "regreso"
      leavingCard.classList.add('dragging');
      layout();
      void leavingCard.offsetWidth;
      requestAnimationFrame(() => leavingCard.classList.remove('dragging'));
    }

    let dragging = false;
    let startX = 0;
    let currentX = 0;
    let frontCard = null;

    function onDown(e){
      if (!mq.matches) return;
      frontCard = cards[order[0]];
      dragging = true;
      startX = e.clientX;
      currentX = startX;
      frontCard.classList.add('dragging');
    }

    function onMove(e){
      if (!dragging || !frontCard) return;
      currentX = e.clientX;
      const deltaX = currentX - startX;
      frontCard.style.transform = `translate(${deltaX}px, 0) rotate(${deltaX / 18}deg)`;
    }

    function onUp(){
      if (!dragging || !frontCard) return;
      dragging = false;
      frontCard.classList.remove('dragging');
      const deltaX = currentX - startX;
      const threshold = 70;

      if (Math.abs(deltaX) >= threshold) {
        const flyX = deltaX < 0 ? -window.innerWidth : window.innerWidth;
        const rotate = deltaX < 0 ? -18 : 18;
        frontCard.style.transform = `translate(${flyX}px, 0) rotate(${rotate}deg)`;
        frontCard.style.opacity = '0';
        setTimeout(cycleForward, 260);
      } else {
        layout();
      }
      frontCard = null;
    }

    grid.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    mq.addEventListener('change', layout);
    layout();
  })();

});