(() => {
  'use strict';
  // Los marcadores y mensajes anteriores siguen llegando a esta página.
  // Limpiar la dirección antes de que se pueda copiar o reenviar.
  function limpiar() {
    if (location.protocol === 'https:' || location.protocol === 'http:') {
      if (location.hash || location.search) history.replaceState(null, '', location.pathname);
    }
  }
  limpiar();
  window.addEventListener('hashchange', limpiar);

  document.addEventListener('DOMContentLoaded', () => {
    const boton = document.getElementById('copyLink');
    const campo = document.getElementById('shareAddress');
    const aviso = document.getElementById('linkNotice');
    const panel = aviso.parentElement;
    const url = document.querySelector('link[rel=canonical]').href;
    let espera;
    const cerrar = () => {
      clearTimeout(espera);
      panel.hidden = true;
      campo.hidden = true;
      campo.value = '';
      aviso.textContent = '';
    };
    boton.addEventListener('click', async () => {
      cerrar();
      let copiado = false;
      try {
        await navigator.clipboard.writeText(url);
        copiado = true;
      } catch {
        panel.hidden = campo.hidden = false;
        campo.value = url;
        campo.focus({preventScroll:true});
        campo.select();
        try { copiado = document.execCommand('copy'); } catch { /* Mantener la selección. */ }
        if (copiado) {
          campo.hidden = true;
          boton.focus({preventScroll:true});
        }
      }
      panel.hidden = false;
      aviso.textContent = copiado ? 'Enlace copiado. Pégalo en WhatsApp.' : 'Copia el enlace seleccionado.';
      if (copiado) espera = setTimeout(cerrar,3500);
    });
    document.addEventListener('click', e => {
      if (!panel.hidden && !boton.parentElement.contains(e.target)) cerrar();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) {
        cerrar();
        boton.focus({preventScroll:true});
      }
    });
  },{once:true});
})();
