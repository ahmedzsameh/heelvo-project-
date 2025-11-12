import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useFavoriteArticle = (articleId: string, articleType: "blog" | "news") => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (userId) {
      checkFavorite();
    }
  }, [userId, articleId]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUserId(session?.user?.id || null);
  };

  const checkFavorite = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from("favorite_articles")
        .select("id")
        .eq("user_id", userId)
        .eq("article_id", articleId)
        .eq("article_type", articleType)
        .maybeSingle();

      if (error) throw error;
      setIsFavorite(!!data);
    } catch (error) {
      console.error("Error checking favorite:", error);
    }
  };

  const toggleFavorite = async () => {
    if (!userId) {
      toast.error("Please sign in to save favorites");
      return;
    }

    setLoading(true);

    try {
      if (isFavorite) {
        const { error } = await supabase
          .from("favorite_articles")
          .delete()
          .eq("user_id", userId)
          .eq("article_id", articleId)
          .eq("article_type", articleType);

        if (error) throw error;
        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        const { error } = await supabase
          .from("favorite_articles")
          .insert({
            user_id: userId,
            article_id: articleId,
            article_type: articleType,
          });

        if (error) throw error;
        setIsFavorite(true);
        toast.success("Added to favorites");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to update favorite");
    } finally {
      setLoading(false);
    }
  };

  return { isFavorite, loading, toggleFavorite, isAuthenticated: !!userId };
};

export const useFavoriteEvent = (eventId: string) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (userId) {
      checkFavorite();
    }
  }, [userId, eventId]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUserId(session?.user?.id || null);
  };

  const checkFavorite = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from("favorite_events")
        .select("id")
        .eq("user_id", userId)
        .eq("event_id", eventId)
        .maybeSingle();

      if (error) throw error;
      setIsFavorite(!!data);
    } catch (error) {
      console.error("Error checking favorite:", error);
    }
  };

  const toggleFavorite = async () => {
    if (!userId) {
      toast.error("Please sign in to save favorites");
      return;
    }

    setLoading(true);

    try {
      if (isFavorite) {
        const { error } = await supabase
          .from("favorite_events")
          .delete()
          .eq("user_id", userId)
          .eq("event_id", eventId);

        if (error) throw error;
        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        const { error } = await supabase
          .from("favorite_events")
          .insert({
            user_id: userId,
            event_id: eventId,
          });

        if (error) throw error;
        setIsFavorite(true);
        toast.success("Added to favorites");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to update favorite");
    } finally {
      setLoading(false);
    }
  };

  return { isFavorite, loading, toggleFavorite, isAuthenticated: !!userId };
};