// PIN hashing (PBKDF2) and signed session tokens (HMAC-SHA256) using the Web Crypto API.

const encoder = new TextEncoder();

// Kept low on purpose: Cloudflare's free plan allows about 10 ms of CPU per request, and a 4-digit PIN
// has only 10,000 possibilities, so protection comes from the login lockout, not from slow hashing.
const PBKDF2_ITERATIONS = 10_000;
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// A valid hash of no real PIN. Checked when a username does not exist so response times do not reveal valid usernames.
export const DUMMY_PIN_HASH = 'kItJZ9dqvtjLSyEGlnatpQ.8oQcvpJLkymnBQa2odSEOU9r1uWs5lIAh2PVAUprAIU';

const toBase64Url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromBase64Url = (value: string): Uint8Array => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
};

const derive = async (pin: string, salt: Uint8Array): Promise<Uint8Array> => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    key,
    256
  );
  return new Uint8Array(bits);
};

const constantTimeEqual = (a: Uint8Array, b: Uint8Array): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
};

export const hashPin = async (pin: string): Promise<string> => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pin, salt);
  return `${toBase64Url(salt)}.${toBase64Url(hash)}`;
};

export const verifyPin = async (pin: string, stored: string): Promise<boolean> => {
  const [salt, hash] = stored.split('.');
  if (!salt || !hash) return false;
  return constantTimeEqual(await derive(pin, fromBase64Url(salt)), fromBase64Url(hash));
};

const hmacKey = (secret: string, usage: 'sign' | 'verify') =>
  crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [usage]);

export const signToken = async (userId: number, secret: string): Promise<string> => {
  const payload = toBase64Url(encoder.encode(JSON.stringify({ uid: userId, exp: Date.now() + TOKEN_TTL_MS })));
  const signature = await crypto.subtle.sign('HMAC', await hmacKey(secret, 'sign'), encoder.encode(payload));
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
};

export const verifyToken = async (token: string, secret: string): Promise<number | null> => {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  try {
    const valid = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret, 'verify'),
      fromBase64Url(signature),
      encoder.encode(payload)
    );
    if (!valid) return null;

    const { uid, exp } = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return typeof uid === 'number' && typeof exp === 'number' && exp > Date.now() ? uid : null;
  } catch {
    return null;
  }
};
