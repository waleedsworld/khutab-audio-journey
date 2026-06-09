import { useEffect, useMemo, useRef, useCallback } from 'react';
import {
  assignVariant,
  track,
  type Experiment,
  type ExperimentVariant,
} from '@/lib/ab-testing';

export interface UseExperimentResult {
  /** The variant id assigned to this visitor. */
  variant: string;
  /** True when the assigned variant matches `id`. */
  is: (id: string) => boolean;
  /**
   * Record a conversion for this experiment (e.g. a CTA click). Optionally
   * name the goal and attach metadata.
   */
  convert: (goal?: string, props?: Record<string, unknown>) => void;
}

type VariantInput = string | ExperimentVariant;

function normalizeVariants(variants: VariantInput[]): ExperimentVariant[] {
  return variants.map((v) => (typeof v === 'string' ? { id: v } : v));
}

/**
 * React hook for a single A/B experiment.
 *
 * Assigns a stable variant for the current visitor, fires a one-time exposure
 * event when the component using it mounts, and returns a `convert` helper for
 * recording downstream goals against the same experiment.
 *
 * @example
 *   const cta = useExperiment('hero_cta', ['control', 'urgent']);
 *   <Button onClick={() => cta.convert('generate_click')}>
 *     {cta.is('urgent') ? 'Start now' : 'Generate New Sermon'}
 *   </Button>
 */
export function useExperiment(
  key: string,
  variants: VariantInput[],
): UseExperimentResult {
  const experiment: Experiment = useMemo(
    () => ({ key, variants: normalizeVariants(variants) }),
    // Bucket the variant identities so callers can pass an inline array without
    // re-running assignment on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, JSON.stringify(normalizeVariants(variants).map((v) => v.id))],
  );

  const variant = useMemo(() => assignVariant(experiment), [experiment]);

  const exposedRef = useRef(false);
  useEffect(() => {
    if (exposedRef.current) return;
    exposedRef.current = true;
    track({ type: 'exposure', experiment: key, variant });
  }, [key, variant]);

  const convert = useCallback(
    (goal?: string, props?: Record<string, unknown>) => {
      track({
        type: 'conversion',
        experiment: key,
        variant,
        name: goal,
        props,
      });
    },
    [key, variant],
  );

  const is = useCallback((id: string) => id === variant, [variant]);

  return { variant, is, convert };
}

export default useExperiment;
