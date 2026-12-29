/**
 * Client-side encryption for sensitive profile data.
 *
 *  - Algorithm: XChaCha20-Poly1305 (authenticated encryption, 24-byte random nonce)
 *  - Key: 256-bit, generated once per device and kept in secure storage
 *    (iOS Keychain / Android Keystore on native, namespaced storage on web).
 *  - Only ciphertext ever leaves the device. The server stores opaque strings
 *    like "v1.<base64>" and cannot read them.
 *
 * Module boundary: nothing outside this file touches raw keys.
 */
import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { utf8ToBytes, bytesToUtf8 } from '@noble/ciphers/utils.js';
import { getRandomBytes } from 'expo-crypto';
import { secureGet, secureSet } from '@/lib/secure-store';
import { bytesToBase64, base64ToBytes } from '@/lib/base64';

const KEY_NAME = 'llp.enc.v1.key';
const PREFIX = 'v1.';
let cachedKey: Uint8Array | null = null;

async function getKey(): Promise<Uint8Array> {
  if (cachedKey) return cachedKey;
  const stored = await secureGet(KEY_NAME);
  if (stored) {
    cachedKey = base64ToBytes(stored);
    return cachedKey;
  }
  const fresh = getRandomBytes(32);
  await secureSet(KEY_NAME, bytesToBase64(fresh));
  cachedKey = fresh;
  return fresh;
}

export async function encryptText(plain: string): Promise<string> {
  const key = await getKey();
  const nonce = getRandomBytes(24);
  const cipher = xchacha20poly1305(key, nonce);
  const sealed = cipher.encrypt(utf8ToBytes(plain));
  const packed = new Uint8Array(nonce.length + sealed.length);
  packed.set(nonce, 0);
  packed.set(sealed, nonce.length);
  return PREFIX + bytesToBase64(packed);
}

export async function decryptText(token: string): Promise<string> {
  if (!token.startsWith(PREFIX)) throw new Error('Unknown ciphertext format');
  const key = await getKey();
  const packed = base64ToBytes(token.slice(PREFIX.length));
  const nonce = packed.slice(0, 24);
  const sealed = packed.slice(24);
  const plain = xchacha20poly1305(key, nonce).decrypt(sealed);
  return bytesToUtf8(plain);
}

export async function encryptJSON(value: unknown): Promise<string> {
  return encryptText(JSON.stringify(value));
}

export async function decryptJSON<T>(token: string): Promise<T> {
  return JSON.parse(await decryptText(token)) as T;
}

export function isCiphertext(v: unknown): v is string {
  return typeof v === 'string' && v.startsWith(PREFIX);
}
