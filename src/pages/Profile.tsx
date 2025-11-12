import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { LogOut, Heart, Calendar, BookOpen, Newspaper, Loader2, BarChart3, Edit2, Upload } from "lucide-react";

interface FavoriteArticle {
  id: string;
  article_id: string;
  article_type: "blog" | "news";
  created_at: string;
}

interface FavoriteEvent {
  id: string;
  event_id: string;
  created_at: string;
}

interface EventRegistration {
  id: string;
  event_id: string;
  registration_date: string;
  status: string;
}

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [favoriteArticles, setFavoriteArticles] = useState<FavoriteArticle[]>([]);
  const [favoriteEvents, setFavoriteEvents] = useState<FavoriteEvent[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      setUser(session.user);
      await loadUserData(session.user.id);
    } catch (error) {
      console.error("Error checking user:", error);
      navigate("/auth");
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async (userId: string) => {
    try {
      // Load profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileError) throw profileError;
      setDisplayName(profile?.display_name || "");
      setAvatarUrl(profile?.avatar_url || null);

      // Load favorite articles
      const { data: articles, error: articlesError } = await supabase
        .from("favorite_articles")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (articlesError) throw articlesError;
      setFavoriteArticles((articles || []) as FavoriteArticle[]);

      // Load favorite events
      const { data: events, error: eventsError } = await supabase
        .from("favorite_events")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (eventsError) throw eventsError;
      setFavoriteEvents(events || []);

      // Load registrations
      const { data: regs, error: regsError } = await supabase
        .from("event_registrations")
        .select("*")
        .eq("user_id", userId)
        .order("registration_date", { ascending: false });

      if (regsError) throw regsError;
      setRegistrations(regs || []);
    } catch (error: any) {
      toast.error("Failed to load your data");
      console.error("Error loading user data:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Failed to log out");
    }
  };

  const removeFavoriteArticle = async (id: string) => {
    try {
      const { error } = await supabase
        .from("favorite_articles")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setFavoriteArticles(favoriteArticles.filter(item => item.id !== id));
      toast.success("Removed from favorites");
    } catch (error) {
      toast.error("Failed to remove favorite");
    }
  };

  const removeFavoriteEvent = async (id: string) => {
    try {
      const { error } = await supabase
        .from("favorite_events")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setFavoriteEvents(favoriteEvents.filter(item => item.id !== id));
      toast.success("Removed from favorites");
    } catch (error) {
      toast.error("Failed to remove favorite");
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);

      if (!event.target.files || event.target.files.length === 0) {
        return;
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const filePath = `${user!.id}/${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      toast.success("Avatar uploaded successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to upload avatar");
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: displayName,
          avatar_url: avatarUrl,
        })
        .eq("id", user!.id);

      if (error) throw error;

      toast.success("Profile updated successfully");
      setEditDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const initials = displayName 
    ? displayName.substring(0, 2).toUpperCase() 
    : user.email?.substring(0, 2).toUpperCase() || "U";

  const allActivity = [
    ...favoriteArticles.map(a => ({ type: 'article', date: a.created_at, id: a.id })),
    ...favoriteEvents.map(e => ({ type: 'event', date: e.created_at, id: e.id })),
    ...registrations.map(r => ({ type: 'registration', date: r.registration_date, id: r.id })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName || user.email || "User"} />}
                    <AvatarFallback className="text-lg">{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{displayName || user.email}</CardTitle>
                    <CardDescription>Manage your wellness journey</CardDescription>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Edit2 className="w-4 h-4 mr-2" />
                        Edit Profile
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                        <DialogDescription>Update your profile information</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="flex flex-col items-center gap-4">
                          <Avatar className="w-24 h-24">
                            {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName || "User"} />}
                            <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col items-center gap-2">
                            <Label htmlFor="avatar" className="cursor-pointer">
                              <div className="flex items-center gap-2 text-sm text-primary hover:underline">
                                <Upload className="w-4 h-4" />
                                {uploading ? "Uploading..." : "Upload Avatar"}
                              </div>
                            </Label>
                            <Input
                              id="avatar"
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleAvatarUpload}
                              disabled={uploading}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="displayName">Display Name</Label>
                          <Input
                            id="displayName"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="Enter your display name"
                          />
                        </div>
                        <Button onClick={handleUpdateProfile} className="w-full">
                          Save Changes
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button variant="outline" onClick={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Content Tabs */}
          <Tabs defaultValue="dashboard" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="dashboard">
                <BarChart3 className="w-4 h-4 mr-2" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="articles">
                <Heart className="w-4 h-4 mr-2" />
                Saved Articles
              </TabsTrigger>
              <TabsTrigger value="events">
                <Heart className="w-4 h-4 mr-2" />
                Favorite Events
              </TabsTrigger>
              <TabsTrigger value="registrations">
                <Calendar className="w-4 h-4 mr-2" />
                Registrations
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Saved Articles</CardTitle>
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{favoriteArticles.length}</div>
                    <p className="text-xs text-muted-foreground">Total articles saved</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Favorite Events</CardTitle>
                    <Heart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{favoriteEvents.length}</div>
                    <p className="text-xs text-muted-foreground">Events you love</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Registrations</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{registrations.length}</div>
                    <p className="text-xs text-muted-foreground">Events registered</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Your latest interactions</CardDescription>
                </CardHeader>
                <CardContent>
                  {allActivity.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No recent activity</p>
                  ) : (
                    <div className="space-y-3">
                      {allActivity.map((activity) => (
                        <div key={activity.id} className="flex items-center gap-3 border-b pb-3 last:border-0">
                          {activity.type === 'article' && <BookOpen className="w-4 h-4 text-primary" />}
                          {activity.type === 'event' && <Heart className="w-4 h-4 text-primary" />}
                          {activity.type === 'registration' && <Calendar className="w-4 h-4 text-primary" />}
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {activity.type === 'article' && 'Saved an article'}
                              {activity.type === 'event' && 'Favorited an event'}
                              {activity.type === 'registration' && 'Registered for an event'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(activity.date).toLocaleDateString()} at {new Date(activity.date).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="articles" className="space-y-4">
              {favoriteArticles.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No saved articles yet</p>
                    <Button variant="link" onClick={() => navigate("/blog")}>
                      Browse Blog
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                favoriteArticles.map((article) => (
                  <Card key={article.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {article.article_type === "blog" ? (
                              <BookOpen className="w-4 h-4" />
                            ) : (
                              <Newspaper className="w-4 h-4" />
                            )}
                            <Badge variant="secondary">{article.article_type}</Badge>
                          </div>
                          <CardTitle>Article ID: {article.article_id}</CardTitle>
                          <CardDescription>
                            Saved on {new Date(article.created_at).toLocaleDateString()}
                          </CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/${article.article_type}/${article.article_id}`)}
                          >
                            View
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFavoriteArticle(article.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="events" className="space-y-4">
              {favoriteEvents.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No favorite events yet</p>
                    <Button variant="link" onClick={() => navigate("/events")}>
                      Browse Events
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                favoriteEvents.map((event) => (
                  <Card key={event.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle>Event ID: {event.event_id}</CardTitle>
                          <CardDescription>
                            Saved on {new Date(event.created_at).toLocaleDateString()}
                          </CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/events/${event.event_id}`)}
                          >
                            View
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFavoriteEvent(event.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="registrations" className="space-y-4">
              {registrations.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No event registrations yet</p>
                    <Button variant="link" onClick={() => navigate("/events")}>
                      Browse Events
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                registrations.map((registration) => (
                  <Card key={registration.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant={registration.status === "confirmed" ? "default" : "secondary"}>
                              {registration.status}
                            </Badge>
                          </div>
                          <CardTitle>Event ID: {registration.event_id}</CardTitle>
                          <CardDescription>
                            Registered on {new Date(registration.registration_date).toLocaleDateString()}
                          </CardDescription>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/events/${registration.event_id}`)}
                        >
                          View Event
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Profile;