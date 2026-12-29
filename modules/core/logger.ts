/** Minimal tagged logger so every module's output is identifiable. */
type Level = 'info' | 'warn' | 'error' | 'debug';

const enabled = true;

export const logger = {
  info: (tag: string, ...args: unknown[]) => enabled && console.log(`[${tag}]`, ...args),
  warn: (tag: string, ...args: unknown[]) => enabled && console.warn(`[${tag}]`, ...args),
  error: (tag: string, ...args: unknown[]) => enabled && console.error(`[${tag}]`, ...args),
  debug: (tag: string, ...args: unknown[]) => enabled && __DEV__ && console.log(`[${tag}:debug]`, ...args),
};

export type { Level };
