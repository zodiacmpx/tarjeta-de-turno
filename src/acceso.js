(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const binario = s => Uint8Array.from(atob(s), caracter => caracter.charCodeAt(0));
  const entrada = location.hash;
  const ruta = location.pathname;
  const ranura = 'turno:' + ruta;
  const recarga = !entrada && history.state?.equipo === true;
  // Los enlaces antiguos siguen funcionando. No enviar la clave al servidor,
  // ni reproducirla en la barra al compartir la dirección pública.
  if (entrada || location.search) history.replaceState(null, '', ruta);

  function olvidar() {
    try { sessionStorage.removeItem(ranura); } catch { /* Almacenamiento bloqueado. */ }
    history.replaceState(null, '', ruta);
  }

  function montar(contenido, acceso = '') {
    const scripts = Array.from(contenido.querySelectorAll('script'), s => s.textContent);
    contenido.querySelectorAll('script,noscript').forEach(n => n.remove());
    const vista = document.importNode(contenido, true);
    const controles = acceso ? $('compartir').content.cloneNode(true) : null;
    document.body.replaceChildren(...Array.from(vista.childNodes));
    for (const codigo of scripts) {
      const script = document.createElement('script');
      script.textContent = codigo;
      document.body.append(script);
    }
    if (controles) {
      document.querySelector('main').after(controles);
      compartir(acceso);
    }
  }

  function compartir(acceso) {
    const boton = $('compartirEquipo'), aviso = $('estadoEquipo'), campo = $('copiaEquipo');
    const enlace = location.origin + ruta + acceso;
    boton.addEventListener('click', async () => {
      let listo = false;
      try {
        await navigator.clipboard.writeText(enlace);
        listo = true;
      } catch {
        campo.hidden = false;
        campo.value = enlace;
        campo.focus();
        campo.select();
        try { listo = document.execCommand('copy'); } catch { /* Dejar seleccionado. */ }
      }
      if (listo) {
        campo.value = '';
        campo.hidden = true;
        boton.focus({preventScroll:true});
      }
      aviso.textContent = listo ? 'Enlace copiado. Pégalo en el chat del equipo.' :
        'Copia el enlace seleccionado y pégalo en el chat del equipo.';
    });
    $('salirEquipo').addEventListener('click', () => {
      olvidar();
      location.reload();
    });
  }

  async function conDirectorio(fragmento) {
    if (!/^#v1\.[\w-]{43}$/.test(fragmento) || window.top !== window ||
        !window.isSecureContext || !window.crypto?.subtle) return null;
    const datos = binario(fragmento.slice(4).replace(/-/g, '+').replace(/_/g, '/') + '=');
    const clave = await crypto.subtle.importKey('raw', datos, 'AES-GCM', false, ['decrypt']);
    datos.fill(0);
    const paquete = binario($('paquete').textContent);
    const html = await crypto.subtle.decrypt({name:'AES-GCM', iv:paquete.subarray(0,12)}, clave, paquete.subarray(12));
    return new DOMParser().parseFromString(new TextDecoder().decode(html), 'text/html');
  }

  async function iniciar() {
    let acceso = entrada;
    if (recarga) {
      try { acceso = sessionStorage.getItem(ranura) || ''; } catch { /* Usar el formulario libre. */ }
    }
    const doc = acceso ? await conDirectorio(acceso).catch(() => null) : null;
    if (!doc) {
      olvidar();
      montar($('libre').content);
      if (acceso.startsWith('#v1.')) {
        $('publicHelp').textContent = 'Puedes completar los datos aquí. Para ver el directorio, abre el enlace completo del equipo en tu navegador.';
      }
      return;
    }
    try {
      sessionStorage.setItem(ranura, acceso);
      history.replaceState({equipo:true}, '', ruta);
    } catch { /* El enlace también abre en navegadores sin almacenamiento. */ }
    document.title = doc.title;
    $('estilo-inicio').textContent = doc.querySelector('style').textContent;
    montar(doc.body, acceso);
  }

  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#v1.')) location.reload();
  });
  void iniciar();
})();
