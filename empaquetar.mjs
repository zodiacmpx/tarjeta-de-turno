import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const normalizar = s => s.replace(/\r\n?/g, '\n');
const recurso = async nombre => normalizar(await readFile(new URL('./src/' + nombre, import.meta.url), 'utf8'));
const huella = js => "'sha256-" + createHash('sha256').update(js).digest('base64') + "'";

// La entrada es la plantilla autónoma con el directorio público.
// No incorporar credenciales, enlaces antiguos ni archivos de distribución.
export async function empaquetar(entrada) {
  const html = normalizar(entrada);
  if (/#v1\.|@@|id="openWeb"|id="paquete"|id="copyLink"/.test(html) || !html.includes('id="directory"')) {
    throw Error('Se necesita la plantilla pública limpia.');
  }
  const boton = await recurso('portada.html');
  const acceso = await recurso('acceso.js');
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/gi), m => m[1]);
  if (scripts.length !== 2 || scripts.length !== (html.match(/<script\b/gi) ?? []).length) {
    throw Error('Revisa los scripts integrados.');
  }
  const firmas = [acceso,...scripts].map(huella).join(' ');
  const cabecera = `<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="description" content="Tarjeta de turno y calculadora de operación. Elige tu nombre, teléfonos y zonas para generar la imagen y el mensaje de WhatsApp.">
<link rel="canonical" href="https://zodiacmpx.github.io/tarjeta-de-turno/">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${firmas}; style-src 'unsafe-inline'; img-src data:; frame-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<script>${acceso}</script>`;
  const estilos = `
.share-turn{display:flex;align-items:center}
#copyLink{color:var(--purple);border-color:#d6cef7}
.bar{position:relative}
.share-feedback{position:absolute;right:0;top:calc(100% + 6px);width:min(100%,310px);background:white;color:var(--ink);padding:14px 16px;border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 30px #24124621;z-index:10;font-size:14px;line-height:1.45}
#shareAddress{margin-top:8px}
@media(max-width:955px){
  #copyLink{width:44px;padding:0}
  #copyLink span{display:none}
}
@media(max-width:804px){#directoryButton .long{display:none}}
@media(max-width:570px){#directoryButton{width:44px;padding:0}#directoryButton>span{display:none}}
@media(max-width:460px){.brand span{display:none}}
`;
  return html.replace('<title>', () => cabecera + '\n<title>')
    .replace('</style>', () => estilos + '</style>')
    .replace('<div class="header-tools">', inicio => inicio + '\n' + boton);
}
