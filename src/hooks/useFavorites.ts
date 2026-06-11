
import { useCallback, useEffect, useState } from 'react';
import { Sermon } from '@/lib/api';

// Key used to persist the user's saved sermons in the browser.
const STORAGE_KEY = 'khutab:favorites';

// A saved sermon is a plain Sermon plus a stable id and the time it was saved,
// so the Favorites page can render, sort and de-duplicate entries reliably.
export interface FavoriteSermon extends Sermon {
  id: string;
  savedAt: number;
}

/**
 * Build a stable identifier for a sermon.
 *
 * The generation API does not return an id, so we derive one from the fields
 * that uniquely describe a sermon (its title and audio path). This keeps the
 * same sermon from being saved twice and lets us look it up for removal.
 */
export const getSermonId = (sermon: Pick<Sermon, 'title' | 'audio_url'>): string =>
  `${sermon.title}::${sermon.audio_url}`;

const readFavorites = (): FavoriteSermon[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FavoriteSermon[]) : [];
  } catch (error) {
    console.error('Failed to read saved sermons from storage:', error);
    return [];
  }
};

/**
 * useFavorites — persist the user's saved sermons in localStorage.
 *
 * Provides the current list plus helpers to add, remove, toggle and query
 * favorites. Changes are mirrored to every open tab through the `storage`
 * event so the list stays in sync across windows.
 */
export const useFavorites = () => {
  const [favorites, setFavorites] = useState<FavoriteSermon[]>(readFavorites);

  // Persist whenever the list changes.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Failed to save sermons to storage:', error);
    }
  }, [favorites]);

  // Keep the list in sync when another tab updates it.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setFavorites(readFavorites());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isFavorite = useCallback(
    (sermon: Pick<Sermon, 'title' | 'audio_url'>) => {
      const id = getSermonId(sermon);
      return favorites.some((fav) => fav.id === id);
    },
    [favorites],
  );

  const addFavorite = useCallback((sermon: Sermon) => {
    const id = getSermonId(sermon);
    setFavorites((prev) => {
      if (prev.some((fav) => fav.id === id)) return prev;
      return [{ ...sermon, id, savedAt: Date.now() }, ...prev];
    });
  }, []);

  const removeFavorite = useCallback((id: string) => {
    setFavorites((prev) => prev.filter((fav) => fav.id !== id));
  }, []);

  // Add when missing, remove when present. Returns the new saved state so
  // callers can surface an appropriate confirmation to the user.
  const toggleFavorite = useCallback((sermon: Sermon): boolean => {
    const id = getSermonId(sermon);
    let nowSaved = false;
    setFavorites((prev) => {
      if (prev.some((fav) => fav.id === id)) {
        return prev.filter((fav) => fav.id !== id);
      }
      nowSaved = true;
      return [{ ...sermon, id, savedAt: Date.now() }, ...prev];
    });
    return nowSaved;
  }, []);

  return {
    favorites,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
  };
};

export default useFavorites;
