import { createHash, webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const normalizar = s => s.replace(/\r\n?/g, '\n');
const recurso = async nombre => normalizar(await readFile(new URL('./src/' + nombre, import.meta.url), 'utf8'));
const huella = js => "'sha256-" + createHash('sha256').update(js).digest('base64') + "'";

function scriptsDe(html) {
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/gi), m => m[1]);
  if (!scripts.length || scripts.length !== (html.match(/<script\b/gi) ?? []).length) {
    throw new Error('Se requieren scripts integrados sin atributos.');
  }
  return scripts;
}

// La versión libre se puede leer sin un enlace de equipo. La versión con
// directorio siempre viaja cifrada, junto a los controles de acceso.
export async function empaquetar(entrada, bytes, publica) {
  if (bytes.length !== 32) throw new Error('Se necesita una clave de 256 bits.');
  const html = normalizar(entrada), libre = normalizar(publica);
  const cuerpo = libre.match(/<body>([\s\S]+)<\/body>/)?.[1];
  const estilo = libre.match(/<style>([\s\S]+?)<\/style>/)?.[1];
  if (!cuerpo || !estilo || !cuerpo.includes('id="publicHelp"') ||
      /id="(?:name|directory|openWeb)"|FULL_NAMES|#v1\./.test(libre)) throw new Error('Revisa la versión libre.');
  const portada = await recurso('portada.html');
  const acceso = await recurso('acceso.js');
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const clave = await webcrypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt']);
  const cifrado = await webcrypto.subtle.encrypt({name: 'AES-GCM', iv}, clave, Buffer.from(html));
  const paquete = Buffer.concat([iv, Buffer.from(cifrado)]).toString('base64');
  const firmas = new Set([acceso, ...scriptsDe(libre), ...scriptsDe(html)].map(huella));
  return portada.replace('@@SCRIPTS@@', [...firmas].join(' '))
    .replace('@@ESTILO@@', () => estilo)
    .replace('@@LIBRE@@', () => cuerpo)
    .replace('@@PAQUETE@@', paquete)
    .replace('@@ACCESO@@', () => acceso);
}
