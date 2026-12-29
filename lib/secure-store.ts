import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Cross-platform secure storage.
 *
 * On native we use the OS keychain / Keystore via expo-secure-store.
 * On web there is no secure enclave, so we fall back to a namespaced
 * localStorage entry. This is "good enough" for the free-tier MVP and keeps a
 * single API surface across platforms. See modules/profile/crypto.ts for how
 * this is used to keep encryption keys off the server.
 */

const WEB_PREFIX = 'llp.secure.';

function isWeb(): boolean {
  return Platform.OS === 'web';
}

export async function secureGet(key: string): Promise<string | null> {
  if (isWeb()) {
    try {
      return globalThis.localStorage?.getItem(WEB_PREFIX + key) ?? null;
    } catch {
      return null;
    }
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

export async function secureSet(key: string, value: string): Promise<void> {
  if (isWeb()) {
    try {
      globalThis.localStorage?.setItem(WEB_PREFIX + key, value);
    } catch {
      /* ignore quota / privacy-mode errors */
    }
    return;
  }
  try {
    await SecureStore.setItemAsync(key, value);
  } catch {
    /* ignore */
  }
}

export async function secureDelete(key: string): Promise<void> {
  if (isWeb()) {
    try {
      globalThis.localStorage?.removeItem(WEB_PREFIX + key);
    } catch {
      /* ignore */
    }
    return;
  }
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    /* ignore */
  }
}
