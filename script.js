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

  /* ---------- Validación del formulario de contacto ---------- */
  const form = document.getElementById('contactoForm');
  const formStatus = document.getElementById('formStatus');

  const validators = {
    nombre: (v) => v.trim().length >= 2 ? '' : 'Ingresá tu nombre completo.',
    telefono: (v) => v.trim().length >= 6 ? '' : 'Ingresá un teléfono válido.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Ingresá un correo electrónico válido.',
    mensaje: (v) => v.trim().length >= 10 ? '' : 'Contanos un poco más sobre tu consulta (mínimo 10 caracteres).'
  };

  function validateField(field){
    const value = field.value;
    const errorEl = document.getElementById(`error-${field.id}`);
    const message = validators[field.id] ? validators[field.id](value) : '';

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

  if (form) {
    ['nombre', 'telefono', 'email', 'mensaje'].forEach(id => {
      const field = document.getElementById(id);
      if (field) {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
          if (field.classList.contains('invalid')) validateField(field);
        });
      }
    });

    // Reemplazá esta URL por tu propio endpoint de Formspree.
    // 1. Creá una cuenta gratis en https://formspree.io
    // 2. Creá un formulario nuevo, te va a dar una URL tipo https://formspree.io/f/xxxxxxxx
    // 3. Pegala acá abajo, reemplazando 'TU_FORM_ID'
    const FORMSPREE_ENDPOINT = 'https://formspree.io/f/TU_FORM_ID';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const fields = ['nombre', 'telefono', 'email', 'mensaje'].map(id => document.getElementById(id));
      const allValid = fields.map(validateField).every(Boolean);

      if (!allValid) {
        formStatus.textContent = 'Revisá los campos marcados en rojo.';
        formStatus.className = 'form-status error';
        return;
      }

      const nombre = document.getElementById('nombre').value.trim();
      const telefono = document.getElementById('telefono').value.trim();
      const email = document.getElementById('email').value.trim();
      const mensaje = document.getElementById('mensaje').value.trim();

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      formStatus.textContent = 'Enviando tu consulta...';
      formStatus.className = 'form-status';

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

      formStatus.textContent = 'Redirigiendo a WhatsApp...';
      formStatus.className = 'form-status success';

      window.open(url, '_blank', 'noopener');
      form.reset();
      if (submitBtn) submitBtn.disabled = false;
    });
  }

});