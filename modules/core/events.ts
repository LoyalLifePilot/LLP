/**
 * A tiny, dependency-free typed event bus used for all module-to-module
 * communication. Modules never call each other directly — they emit and listen
 * to events, so any module can be replaced or removed without breaking others.
 */
export type EventHandler<T = unknown> = (payload: T) => void | Promise<void>;

interface EventRecord {
  event: string;
  payload: unknown;
  at: number;
}

export class EventBus {
  private listeners = new Map<string, Set<EventHandler>>();
  private history: EventRecord[] = [];
  private maxHistory = 250;

  on<T = unknown>(event: string, handler: EventHandler<T>): () => void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(handler as unknown as EventHandler);
    return () => this.off(event, handler);
  }

  once<T = unknown>(event: string, handler: EventHandler<T>): () => void {
    const off = this.on<T>(event, async (p: T) => {
      off();
      await handler(p);
    });
    return off;
  }

  off(event: string, handler: EventHandler<any>): void {
    this.listeners.get(event)?.delete(handler as unknown as EventHandler);
  }

  async emit<T = unknown>(event: string, payload?: T): Promise<void> {
    this.history.push({ event, payload, at: Date.now() });
    if (this.history.length > this.maxHistory) this.history.shift();

    const set = this.listeners.get(event);
    if (!set || set.size === 0) return;
    for (const h of [...set]) {
      try {
        await h(payload);
      } catch (e) {
        // A broken listener must never crash the app or block other listeners.
        console.error(`[bus] handler error for "${event}":`, e);
      }
    }
  }

  /** Recent events, optionally filtered by name. Useful for debugging/automation. */
  recent(event?: string): EventRecord[] {
    return event ? this.history.filter((h) => h.event === event) : [...this.history];
  }

  clear(): void {
    this.listeners.clear();
    this.history = [];
  }
}

export const bus = new EventBus();
