// Año dinámico en el footer
document.getElementById('year').textContent = new Date().getFullYear();

// Si una foto no carga (ej. viene de un hosting externo que la bloquea),
// la reemplazamos por un placeholder prolijo en vez del ícono roto del navegador.
document.querySelectorAll('img').forEach(img => {
  img.addEventListener('error', () => {
    const placeholder = document.createElement('div');
    placeholder.className = 'img-fallback';
    placeholder.textContent = img.alt || 'Foto pendiente de subir';
    img.replaceWith(placeholder);
  }, { once: true });
});

// Menú móvil
const burger = document.getElementById('navBurger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// Idioma de la página (cada idioma tiene su propia URL: /, /en y /pt)
const PAGE_LANG = document.documentElement.lang || 'es';

// Formulario: se envía directo a ventas@ con copia a juanmestevez@ (servicio FormSubmit)
const form = document.getElementById('contactForm');
const FORM_MSG = {
  es: { ok: '¡Gracias! Recibimos tu consulta y te respondemos a la brevedad.', err: 'No pudimos enviarla. Abrimos tu programa de correo…', sending: 'Enviando…' },
  en: { ok: 'Thank you! We received your inquiry and will reply soon.', err: 'We could not send it. Opening your email app instead…', sending: 'Sending…' },
  pt: { ok: 'Obrigado! Recebemos sua consulta e responderemos em breve.', err: 'Não foi possível enviar. Abrindo seu app de email…', sending: 'Enviando…' }
};
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const M = FORM_MSG[PAGE_LANG] || FORM_MSG.es;
  const note = document.getElementById('formNote');
  const btn = form.querySelector('button[type="submit"]');
  const data = {
    name: form.nombre.value, email: form.email.value, company: form.empresa.value,
    country: form.pais.value, message: form.mensaje.value,
    _honey: form._honey.value, _cc: 'juanmestevez@agricolasanchez.com.ar',
    _subject: 'Consulta desde la web — ' + form.nombre.value, _template: 'table', _replyto: form.email.value
  };
  btn.disabled = true; note.textContent = M.sending;
  try {
    const r = await fetch('https://formsubmit.co/ajax/ventas@agricolasanchez.com.ar', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data)
    });
    const j = await r.json();
    if (!r.ok || String(j.success) !== 'true') throw new Error('send failed');
    note.textContent = M.ok; form.reset();
  } catch (err) {
    note.textContent = M.err;
    const cuerpo = encodeURIComponent(`Nombre: ${data.name}\nEmpresa: ${data.company}\nPaís: ${data.country}\nEmail: ${data.email}\n\nMensaje:\n${data.message}`);
    window.location.href = `mailto:ventas@agricolasanchez.com.ar,juanmestevez@agricolasanchez.com.ar?subject=${encodeURIComponent(data._subject)}&body=${cuerpo}`;
  } finally { btn.disabled = false; }
});

const btnFicha = document.getElementById('btnFicha');
if (btnFicha) {
  btnFicha.addEventListener('click', () => {
    const lang = PAGE_LANG;
    const txt = {
      es: 'Hola, quisiera recibir la ficha técnica y el catálogo de sus productos. Empresa / país: ',
      en: 'Hello, I would like to receive the technical data sheet and catalog of your products. Company / country: ',
      pt: 'Olá, gostaria de receber a ficha técnica e o catálogo dos seus produtos. Empresa / país: '
    };
    if (!form.mensaje.value) form.mensaje.value = txt[lang] || txt.es;
  });
}

/* ---- Banner y ventana de cotización ---- */
(function () {
  const bar = document.getElementById('quoteBar');
  const modal = document.getElementById('quoteModal');
  if (!bar || !modal) return;
  const T = {
    es: { s: 'Propuesta comercial', b: 'Hola, quisiera recibir una propuesta comercial.\nEmpresa: \nPaís destino: \nVariedad: \nPresentación: \nVolumen: ' },
    en: { s: 'Commercial proposal request', b: 'Hello, I would like to receive a commercial proposal.\nCompany: \nDestination country: \nVariety: \nPackaging: \nVolume: ' },
    pt: { s: 'Pedido de proposta comercial', b: 'Olá, gostaria de receber uma proposta comercial.\nEmpresa: \nPaís de destino: \nVariedade: \nApresentação: \nVolume: ' }
  };

  const TO = 'ventas@agricolasanchez.com.ar', CC = 'juanmestevez@agricolasanchez.com.ar';
  const getLang = () => PAGE_LANG;
  let dismissed = false;
  try { dismissed = sessionStorage.getItem('quote-bar-closed') === '1'; } catch (e) {}

  function setLinks() {
    const t = T[getLang()] || T.es;
    document.getElementById('qoWa').href = 'https://wa.me/5492645066431?text=' + encodeURIComponent(t.b);
    document.getElementById('qoGmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(TO) +
      '&cc=' + encodeURIComponent(CC) + '&su=' + encodeURIComponent(t.s) + '&body=' + encodeURIComponent(t.b);
    const bw=document.getElementById('qbWa'), bm=document.getElementById('qbMail');
    if (bw) bw.href = document.getElementById('qoWa').href;
    if (bm) bm.href = 'mailto:' + TO + ',' + CC + '?subject=' + encodeURIComponent(t.s) + '&body=' + encodeURIComponent(t.b);
    document.getElementById('qoMail').href = 'mailto:' + TO + ',' + CC + '?subject=' + encodeURIComponent(t.s) + '&body=' + encodeURIComponent(t.b);
  }
  setLinks();
  const qbForm = document.getElementById('qbForm');
  if (qbForm) qbForm.addEventListener('click', () => { const f = document.getElementById('contactForm'); if (f && !f.mensaje.value) f.mensaje.value = (T[getLang()] || T.es).b; });
  const openModal = () => { setLinks(); modal.hidden = false; };
  const closeModal = () => { modal.hidden = true; };

  document.getElementById('quoteOpen').addEventListener('click', openModal);
  document.getElementById('quoteModalClose').addEventListener('click', closeModal);
  document.getElementById('qoForm').addEventListener('click', () => { closeModal(); const f = document.getElementById('contactForm'); if (f && !f.mensaje.value) f.mensaje.value = (T[getLang()] || T.es).b; });
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  document.getElementById('quoteClose').addEventListener('click', () => {
    bar.hidden = true; dismissed = true;
    try { sessionStorage.setItem('quote-bar-closed', '1'); } catch (e) {}
  });
  const contacto = document.getElementById('contacto');
  let ready = false;
  const update = () => {
    if (dismissed || !ready) return;
    const atContact = contacto && contacto.getBoundingClientRect().top < window.innerHeight * 0.6;
    bar.hidden = atContact;
  };
  setTimeout(() => { ready = true; update(); }, 3000);
  window.addEventListener('scroll', () => { if (window.scrollY > 150) ready = true; update(); }, { passive: true });
  // los botones "Solicitar ficha"/"Pedí tu cotización" ya llevan al formulario
})();
