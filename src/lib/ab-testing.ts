/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * Responsibilities:
 *  - Assign a stable, deterministic variant to each visitor for a given
 *    experiment (sticky across reloads and route changes, no flicker).
 *  - Expose a small event hook so exposures/conversions can be forwarded to
 *    whatever analytics sink the host app wires up (or just inspected in dev).
 *
 * There is no network or third-party dependency here — assignment is a pure
 * function of a persisted anonymous id and the experiment key, so the same
 * visitor always lands in the same bucket without a server round-trip.
 */

export interface ExperimentVariant {
  /** Stable identifier for the variant, e.g. "control" or "treatment". */
  id: string;
  /**
   * Relative traffic weight. Defaults to 1 when omitted, so a plain list of
   * variants splits traffic evenly.
   */
  weight?: number;
}

export interface Experiment {
  /** Unique, stable key used for bucketing and event names. */
  key: string;
  /** Two or more candidate variants. */
  variants: ExperimentVariant[];
}

export type ABEventType = 'exposure' | 'conversion' | 'custom';

export interface ABEvent {
  type: ABEventType;
  /** Experiment key the event relates to (when applicable). */
  experiment?: string;
  /** Assigned variant id (when applicable). */
  variant?: string;
  /** Free-form event name for `custom`/`conversion` events. */
  name?: string;
  /** Arbitrary contextual metadata. */
  props?: Record<string, unknown>;
  /** Anonymous visitor id the event is attributed to. */
  anonymousId: string;
  /** Unix epoch (ms) the event was recorded. */
  timestamp: number;
}

export type ABEventSink = (event: ABEvent) => void;

const STORAGE_UID_KEY = 'ab.uid';
const STORAGE_OVERRIDE_PREFIX = 'ab.override.';
const URL_OVERRIDE_PREFIX = 'ab_';

const sinks = new Set<ABEventSink>();

function hasWindow(): boolean {
  return typeof window !== 'undefined';
}

function safeGet(key: string): string | null {
  if (!hasWindow()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode / disabled) — degrade gracefully */
  }
}

function createId(): string {
  // Prefer the platform UUID when available; fall back to a random-ish token.
  if (hasWindow() && typeof window.crypto?.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns the persisted anonymous visitor id, minting and storing one on first
 * call. Stable across sessions on the same device/browser.
 */
export function getAnonymousId(): string {
  const existing = safeGet(STORAGE_UID_KEY);
  if (existing) return existing;
  const fresh = createId();
  safeSet(STORAGE_UID_KEY, fresh);
  return fresh;
}

/**
 * Deterministic 32-bit string hash (FNV-1a). Small, fast, and stable across
 * runtimes — good enough for uniform-ish traffic splitting.
 */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    // 32-bit FNV prime multiply via shifts to stay in integer range.
    hash = (hash + ((hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24))) >>> 0;
  }
  return hash >>> 0;
}

function readOverride(experimentKey: string): string | null {
  // 1) URL query param wins (handy for QA: ?ab_<key>=<variant>) and is persisted.
  if (hasWindow()) {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get(`${URL_OVERRIDE_PREFIX}${experimentKey}`);
      if (fromUrl) {
        safeSet(`${STORAGE_OVERRIDE_PREFIX}${experimentKey}`, fromUrl);
        return fromUrl;
      }
    } catch {
      /* ignore malformed URLs */
    }
  }
  // 2) Previously forced override.
  return safeGet(`${STORAGE_OVERRIDE_PREFIX}${experimentKey}`);
}

/**
 * Resolve the variant for an experiment for the current visitor.
 *
 * Assignment is deterministic: a given (anonymousId, experiment.key) pair always
 * maps to the same variant, so there is no flash-of-wrong-variant on reload.
 * A QA override (URL param or stored) short-circuits assignment when it names a
 * declared variant.
 */
export function assignVariant(experiment: Experiment): string {
  const variants = experiment.variants;
  if (!variants || variants.length === 0) {
    throw new Error(`Experiment "${experiment.key}" has no variants`);
  }

  const override = readOverride(experiment.key);
  if (override && variants.some((v) => v.id === override)) {
    return override;
  }

  const totalWeight = variants.reduce((sum, v) => sum + (v.weight ?? 1), 0);
  const bucket = hashString(`${getAnonymousId()}:${experiment.key}`) % totalWeight;

  let cursor = 0;
  for (const variant of variants) {
    cursor += variant.weight ?? 1;
    if (bucket < cursor) return variant.id;
  }
  // Fallback (should be unreachable given the modulo bound).
  return variants[variants.length - 1].id;
}

/** Register an analytics sink. Returns an unsubscribe function. */
export function registerSink(sink: ABEventSink): () => void {
  sinks.add(sink);
  return () => sinks.delete(sink);
}

/** Emit an event to every registered sink. */
export function track(event: Omit<ABEvent, 'anonymousId' | 'timestamp'>): void {
  const enriched: ABEvent = {
    ...event,
    anonymousId: getAnonymousId(),
    timestamp: Date.now(),
  };

  sinks.forEach((sink) => {
    try {
      sink(enriched);
    } catch {
      /* a misbehaving sink must never break the app */
    }
  });
}

/**
 * Convenience: a sink that forwards to a global `dataLayer` array when present
 * (GTM-style) and mirrors to the console during development. Wire it up once at
 * app start with `registerSink(defaultConsoleSink)`.
 */
export const defaultConsoleSink: ABEventSink = (event) => {
  if (hasWindow()) {
    const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
    if (Array.isArray(layer)) {
      layer.push({ event: 'ab_event', ...event });
    }
  }
  if (import.meta.env?.DEV) {
    console.debug('[ab]', event.type, event.experiment ?? event.name ?? '', event);
  }
};
