// Password protection for projects: AES-GCM encryption with a key derived from the password
// (PBKDF2, SHA-256), using the browser's built-in Web Crypto. The password is never stored;
// forget it and the data can't be recovered.

export const LOCKED_KIND = 'lumora-locked';
const ITERATIONS = 210_000;

const b64 = (bytes) => {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function keyFrom(password, salt, iterations) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Encrypt any JSON-able value. Returns { kind, v, iterations, salt, iv, data }. */
export async function encryptJSON(value, password) {
  if (!password) throw new Error('Choose a password.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(password, salt, ITERATIONS);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(value))));
  return { kind: LOCKED_KIND, v: 1, iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(data) };
}

/** Decrypt; throws "Wrong password" when the password doesn't match. */
export async function decryptJSON(locked, password) {
  if (locked?.kind !== LOCKED_KIND) throw new Error('This isn’t a password-protected Lumora file.');
  const key = await keyFrom(password, unb64(locked.salt), locked.iterations ?? ITERATIONS);
  let plain;
  try {
    plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(locked.iv) }, key, unb64(locked.data));
  } catch {
    throw new Error('Wrong password.');
  }
  return JSON.parse(new TextDecoder().decode(plain));
}

export const isLocked = (json) => json?.kind === LOCKED_KIND;
