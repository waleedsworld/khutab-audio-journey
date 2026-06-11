import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import Header from '@/components/Header';
import MetaHelmet from '@/components/MetaHelmet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Bookmark, Play, Trash2, PlusCircle } from 'lucide-react';
import useFavorites from '@/hooks/useFavorites';

/**
 * FavoritesPage — lists the sermons the listener has saved.
 *
 * Saved sermons persist in localStorage (see useFavorites). From here a
 * listener can replay one — reusing the existing SermonPage flow by passing
 * the sermon through router state — or remove it from their collection.
 */
const FavoritesPage = () => {
  const navigate = useNavigate();
  const { favorites, removeFavorite } = useFavorites();

  // Reopen a saved sermon in the full-screen player. SermonPage already knows
  // how to hydrate itself from a Sermon handed over via router state.
  const handlePlay = (index: number) => {
    navigate('/sermon', { state: favorites[index] });
  };

  const handleRemove = (id: string, title: string) => {
    removeFavorite(id);
    toast.info('Removed from saved sermons', { description: title });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-secondary/50 to-background">
      <MetaHelmet
        title="Saved Sermons | Islamic AI Sermons"
        description="Revisit the AI-generated Islamic sermons you have saved for later listening and reflection."
        path="/favorites"
      />
      <Header />

      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-4">
              <Bookmark className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Saved Sermons</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Your personal collection of sermons, saved on this device for whenever you
              want to return to them.
            </p>
          </div>

          {favorites.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-6">
                You have not saved any sermons yet. Tap "Save" while listening to build
                your collection.
              </p>
              <Button onClick={() => navigate('/')} size="lg">
                <PlusCircle className="mr-2 h-5 w-5" />
                Generate a Sermon
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {favorites.map((sermon, index) => (
                <Card
                  key={sermon.id}
                  className="border border-primary/10 bg-card/60 backdrop-blur-sm hover:shadow-md transition-all duration-300"
                >
                  <CardContent className="pt-6">
                    <CardTitle className="text-xl mb-2">{sermon.title}</CardTitle>
                    <CardDescription className="line-clamp-3 mb-4">
                      {sermon.text}
                    </CardDescription>
                    <div className="flex items-center gap-2">
                      <Button onClick={() => handlePlay(index)} className="flex-1">
                        <Play className="mr-2 h-4 w-4" />
                        Play
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Remove from saved sermons"
                        onClick={() => handleRemove(sermon.id, sermon.title)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              ← Back to home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FavoritesPage;
