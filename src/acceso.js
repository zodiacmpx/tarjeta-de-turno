(() => {
  'use strict';
  const formulario = document.getElementById('acceso');
  const campo = document.getElementById('enlace');
  const boton = formulario.querySelector('button');
  const aviso = document.getElementById('aviso');
  const binario = s => Uint8Array.from(atob(s), caracter => caracter.charCodeAt(0));

  function cargar(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const scripts = Array.from(doc.scripts, s => s.textContent);
    doc.querySelectorAll('script,noscript').forEach(n => n.remove());
    document.title = doc.title;
    document.getElementById('estilo-inicio').textContent = doc.querySelector('style').textContent;
    document.body.replaceChildren(...Array.from(doc.body.childNodes, n => document.importNode(n, true)));
    for (const codigo of scripts) {
      const script = document.createElement('script');
      script.textContent = codigo;
      document.body.append(script);
    }
  }

  async function abrir(fragmento) {
    if (boton.disabled || !formulario.isConnected) return;
    if (window.top !== window || !window.isSecureContext || !window.crypto?.subtle) {
      aviso.textContent = 'Abre la dirección HTTPS en una pestaña propia de Edge o Chrome.';
      return;
    }
    boton.disabled = true;
    aviso.textContent = '';
    campo.value = '';
    try {
      if (!/^#v1\.[\w-]{43}$/.test(fragmento)) throw Error();
      const datos = binario(fragmento.slice(4).replace(/-/g, '+').replace(/_/g, '/') + '=');
      const clave = await crypto.subtle.importKey('raw', datos, 'AES-GCM', false, ['decrypt']);
      datos.fill(0);
      const paquete = binario(document.getElementById('paquete').textContent);
      const html = await crypto.subtle.decrypt({name:'AES-GCM', iv:paquete.subarray(0,12)}, clave, paquete.subarray(12));
      cargar(new TextDecoder().decode(html));
      window.removeEventListener('hashchange', desdeBarra);
    } catch {
      aviso.textContent = 'El enlace no es válido. Copia el enlace privado completo desde OneDrive.';
      campo.focus();
    } finally {
      boton.disabled = false;
    }
  }

  function desdeBarra() {
    const fragmento = location.hash;
    if (fragmento || location.search) history.replaceState(null, '', location.pathname);
    if (fragmento) void abrir(fragmento);
  }
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    let fragmento = '';
    try {
      const url = new URL(campo.value.trim());
      if (url.origin === location.origin && url.pathname === location.pathname) fragmento = url.hash;
    } catch { /* Mostrar la misma indicación para cualquier enlace no válido. */ }
    void abrir(fragmento);
  });
  window.addEventListener('hashchange', desdeBarra);
  desdeBarra();
})();
