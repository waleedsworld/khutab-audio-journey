# A/B testing harness

A tiny, dependency-free experimentation layer lives in `src/lib/ab-testing.ts`
with a React binding in `src/hooks/useExperiment.ts`. It assigns each visitor a
stable variant and lets you forward exposure/conversion events to any analytics
sink.

## How assignment works

- On first visit an anonymous id is minted and stored in `localStorage`
  (`ab.uid`).
- A variant is chosen deterministically from `hash(anonymousId + experimentKey)`,
  so the same visitor always lands in the same bucket — no flicker on reload and
  no server round-trip.
- Variants can carry relative `weight`s for uneven splits; omit them for an even
  split.

## Using it in a component

```tsx
import useExperiment from '@/hooks/useExperiment';

function Hero() {
  const cta = useExperiment('hero_cta_copy', ['control', 'action']);

  return (
    <button onClick={() => cta.convert('generate_click')}>
      {cta.is('action') ? 'Start Your Sermon' : 'Generate New Sermon'}
    </button>
  );
}
```

The hook fires a one-time `exposure` event on mount and gives you `convert()` for
recording goals against the same experiment. A live example ships in
`src/pages/Index.tsx` (the `hero_cta_copy` experiment on the primary CTA).

## Weighted variants

```ts
useExperiment('pricing_banner', [
  { id: 'control', weight: 3 },
  { id: 'treatment', weight: 1 },
]); // 75% / 25%
```

## Where events go

Events flow to every sink registered with `registerSink`. `main.tsx` wires up
`defaultConsoleSink`, which pushes to a GTM-style `window.dataLayer` when present
and logs to the console in development. To route events to a real backend,
register your own sink at app start:

```ts
import { registerSink } from '@/lib/ab-testing';

registerSink((event) => {
  navigator.sendBeacon('/api/ab', JSON.stringify(event));
});
```

## Forcing a variant (QA)

Append `?ab_<experimentKey>=<variantId>` to any URL to pin a variant for that
visitor, e.g. `/?ab_hero_cta_copy=action`. The override is persisted in
`localStorage` until cleared.
