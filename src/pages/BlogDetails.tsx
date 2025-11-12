import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Heart, Share2, MessageCircle, Clock, User, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const BlogDetails = () => {
  const { blogId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [liked, setLiked] = useState(false);
  const [comment, setComment] = useState("");

  // Mock blog data
  const blogs: Record<string, any> = {
    "massage-mental-health": {
      title: "Benefits of Regular Massages for Mental Health",
      author: "unknown author",
      authorBio: "Wellness expert at Serenity Spa",
      date: "Oct 14, 2025",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&auto=format&fit=crop",
      category: "Mental Health",
      likes: 2,
      comments: [],
      content: `Therapeutic massage has been practiced for thousands of years, and modern science continues to validate its profound effects on mental health and emotional well-being.

## The Science Behind Massage Therapy

Recent studies have shown that regular massage therapy can significantly reduce cortisol levels—the body's primary stress hormone—while simultaneously increasing serotonin and dopamine, neurotransmitters associated with happiness and well-being.

When we're stressed, our muscles tense up as a natural defense mechanism. This physical tension can create a feedback loop, where muscle tightness signals to our brain that we're under threat, perpetuating anxiety and stress responses.

## Key Mental Health Benefits

### Stress Reduction
Massage therapy activates the parasympathetic nervous system, promoting relaxation and reducing the production of stress hormones. Even a single massage session can lower heart rate, blood pressure, and cortisol levels.

### Anxiety Relief
Regular massage sessions have been shown to reduce symptoms of generalized anxiety disorder. The combination of physical touch, focused attention, and relaxation techniques helps calm an overactive nervous system.

### Improved Sleep Quality
Many people who receive regular massages report better sleep patterns. By reducing stress and promoting relaxation, massage therapy helps regulate sleep cycles and combat insomnia.

### Enhanced Mood
The increase in serotonin and dopamine production during massage can help alleviate symptoms of depression and improve overall mood. Many clients report feeling more optimistic and emotionally balanced after sessions.

## Making Massage Part of Your Wellness Routine

Consider scheduling regular massage appointments—whether weekly, bi-weekly, or monthly—based on your needs and budget. Even occasional massage sessions can provide significant mental health benefits.

At Serenity Spa, we offer various massage modalities tailored to your specific needs, from Swedish relaxation massage to deep tissue therapy. Our experienced therapists can help you determine the best approach for your mental wellness journey.

Remember, taking time for self-care isn't selfish—it's essential for maintaining mental health and overall wellbeing.`
    }
  };

  const blog = blogs[blogId || ""];

  const handleLike = () => {
    setLiked(!liked);
    toast({
      title: liked ? "Like removed" : "Article liked!",
      description: liked ? "" : "Added to your favorites"
    });
  };

  const handleComment = () => {
    if (!comment.trim()) return;
    toast({
      title: "Comment posted!",
      description: "Your comment has been added successfully."
    });
    setComment("");
  };

  if (!blog) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
            <Button onClick={() => navigate("/blog")}>Back to Blog</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero Image */}
        <div className="relative h-96 overflow-hidden">
          <img 
            src={blog.image} 
            alt={blog.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>

        <div className="container mx-auto px-4 -mt-20 relative z-10 pb-12">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate("/blog")}
            className="mb-4 bg-background/80 backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog
          </Button>

          <div className="max-w-4xl mx-auto">
            <Card className="p-6 md:p-12 bg-background">
              {/* Header */}
              <div className="mb-8">
                <Badge className="mb-4">{blog.category}</Badge>
                <h1 className="text-3xl md:text-4xl font-bold mb-4">{blog.title}</h1>
                
                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>By {blog.author}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{blog.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{blog.readTime}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLike}
                    className={liked ? "text-destructive border-destructive" : ""}
                  >
                    <Heart className={`w-4 h-4 mr-2 ${liked ? "fill-current" : ""}`} />
                    {blog.likes + (liked ? 1 : 0)}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>

              {/* Content */}
              <div className="prose prose-lg max-w-none mb-12">
                {blog.content.split('\n\n').map((paragraph: string, index: number) => {
                  if (paragraph.startsWith('##')) {
                    return <h2 key={index} className="text-2xl font-bold mt-8 mb-4">{paragraph.replace('## ', '')}</h2>;
                  } else if (paragraph.startsWith('###')) {
                    return <h3 key={index} className="text-xl font-semibold mt-6 mb-3">{paragraph.replace('### ', '')}</h3>;
                  } else {
                    return <p key={index} className="text-muted-foreground mb-4 leading-relaxed">{paragraph}</p>;
                  }
                })}
              </div>

              {/* Author Info */}
              <div className="border-t pt-8 mb-8">
                <h3 className="text-xl font-bold mb-4">About the Author</h3>
                <div className="flex items-start gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback>{blog.author[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold mb-1">{blog.author}</h4>
                    <p className="text-sm text-muted-foreground">{blog.authorBio}</p>
                  </div>
                </div>
              </div>

              {/* Comments Section */}
              <div className="border-t pt-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Comments ({blog.comments.length})
                </h3>

                {/* Add Comment */}
                <div className="mb-8">
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="mb-3"
                  />
                  <Button onClick={handleComment} disabled={!comment.trim()}>
                    Post Comment
                  </Button>
                </div>

                {/* Comments List */}
                {blog.comments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                ) : (
                  <div className="space-y-6">
                    {blog.comments.map((comment: any, index: number) => (
                      <div key={index} className="flex gap-4">
                        <Avatar>
                          <AvatarFallback>{comment.author[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold">{comment.author}</span>
                            <span className="text-xs text-muted-foreground">{comment.date}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{comment.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default BlogDetails;
