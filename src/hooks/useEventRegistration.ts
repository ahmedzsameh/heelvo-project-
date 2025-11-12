import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useEventRegistration = (eventId: string) => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (userId) {
      checkRegistration();
    }
  }, [userId, eventId]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUserId(session?.user?.id || null);
  };

  const checkRegistration = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from("event_registrations")
        .select("id, status")
        .eq("user_id", userId)
        .eq("event_id", eventId)
        .maybeSingle();

      if (error) throw error;
      setIsRegistered(!!data && data.status === "confirmed");
    } catch (error) {
      console.error("Error checking registration:", error);
    }
  };

  const register = async () => {
    if (!userId) {
      toast.error("Please sign in to register for events");
      return false;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("event_registrations")
        .insert({
          user_id: userId,
          event_id: eventId,
          status: "confirmed",
        });

      if (error) throw error;

      setIsRegistered(true);
      toast.success("Successfully registered for the event!");
      return true;
    } catch (error: any) {
      if (error.code === "23505") {
        toast.error("You are already registered for this event");
      } else {
        toast.error(error.message || "Failed to register for event");
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  const cancelRegistration = async () => {
    if (!userId) return false;

    setLoading(true);

    try {
      const { error } = await supabase
        .from("event_registrations")
        .update({ status: "cancelled" })
        .eq("user_id", userId)
        .eq("event_id", eventId);

      if (error) throw error;

      setIsRegistered(false);
      toast.success("Registration cancelled");
      return true;
    } catch (error: any) {
      toast.error(error.message || "Failed to cancel registration");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { isRegistered, loading, register, cancelRegistration, isAuthenticated: !!userId };
};