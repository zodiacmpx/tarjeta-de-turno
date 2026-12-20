import { createHash, webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const normalizar = s => s.replace(/\r\n?/g, '\n');
const recurso = async nombre => normalizar(await readFile(new URL('./src/' + nombre, import.meta.url), 'utf8'));
const huella = js => "'sha256-" + createHash('sha256').update(js).digest('base64') + "'";

// Solo se publica el resultado de esta función. El HTML de entrada y la clave
// permanecen fuera de la carpeta del repositorio.
export async function empaquetar(entrada, bytes) {
  if (bytes.length !== 32) throw new Error('Se necesita una clave de 256 bits.');
  const html = normalizar(entrada);
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/gi), m => m[1]);
  if (!scripts.length || scripts.length !== (html.match(/<script\b/gi) ?? []).length) {
    throw new Error('Se requieren scripts integrados sin atributos.');
  }
  const portada = await recurso('portada.html');
  const acceso = await recurso('acceso.js');
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const clave = await webcrypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt']);
  const cifrado = await webcrypto.subtle.encrypt({name: 'AES-GCM', iv}, clave, Buffer.from(html));
  const paquete = Buffer.concat([iv, Buffer.from(cifrado)]).toString('base64');
  return portada.replace('@@SCRIPTS@@', [acceso, ...scripts].map(huella).join(' '))
    .replace('@@PAQUETE@@', paquete)
    .replace('@@ACCESO@@', () => acceso);
}
