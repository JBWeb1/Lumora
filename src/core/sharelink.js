// Share a whole dashboard as a link: the project (data, cleaning steps, report, goals) is
// compressed into the part after #view=, so nothing is uploaded anywhere.

const PREFIX = 'v1.';
/** Above this many characters a link won't open reliably (browsers and chat apps cut it). */
export const MAX_LINK_CHARS = 1_500_000;
/** Above this, some email and chat apps may cut the link. */
export const LONG_LINK_CHARS = 8_000;

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes, stream) {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

/** Compress a project into a link-safe string. */
export async function encodeShare(project) {
  const bytes = new TextEncoder().encode(JSON.stringify(project));
  return PREFIX + toBase64Url(await pipe(bytes, new CompressionStream('deflate-raw')));
}

/** The project inside a #view= code; throws a readable error for damaged links. */
export async function decodeShare(code) {
  if (!String(code).startsWith(PREFIX)) throw new Error('This dashboard link is from a newer or unknown version of Lumora.');
  try {
    const bytes = await pipe(fromBase64Url(code.slice(PREFIX.length)), new DecompressionStream('deflate-raw'));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error('This dashboard link is incomplete or damaged. Ask for the link again.');
  }
}
