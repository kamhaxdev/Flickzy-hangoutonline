import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getBlogPosts, subscribeToNewsletter } from '@/db/api';
import type { BlogPostWithAuthor } from '@/types/types';
import { Calendar, Eye, Tag, Mail, Sparkles } from 'lucide-react';

export default function Blog() {
  const [posts, setPosts] = useState<BlogPostWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await getBlogPosts();
      setPosts(data);
    } catch (error) {
      console.error('Error loading blog posts:', error);
      toast({
        title: 'Error',
        description: 'Failed to load blog posts',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: 'Email required',
        description: 'Please enter your email address',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSubscribing(true);
      await subscribeToNewsletter(email);
      toast({
        title: 'Subscribed! 🎉',
        description: 'You\'ve been added to our newsletter',
      });
      setEmail('');
    } catch (error: unknown) {
      console.error('Error subscribing:', error);
      const errorMessage = error instanceof Error && error.message.includes('duplicate')
        ? 'You\'re already subscribed!'
        : 'Failed to subscribe. Please try again.';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setSubscribing(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
        <div className="container mx-auto px-4 py-16 xl:py-24 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Flickzy Blog</span>
            </div>
            <h1 className="text-4xl xl:text-6xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Stories, Updates & Insights
            </h1>
            <p className="text-lg xl:text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover the latest news, tips, and stories about social entertainment and connecting with friends
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="xl:col-span-2 space-y-8">
            {loading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="w-full h-64 bg-muted" />
                    <CardHeader>
                      <Skeleton className="h-8 w-3/4 bg-muted" />
                      <Skeleton className="h-4 w-full bg-muted" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-4 w-full bg-muted" />
                      <Skeleton className="h-4 w-2/3 bg-muted mt-2" />
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : posts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No blog posts yet. Check back soon!</p>
                </CardContent>
              </Card>
            ) : (
              posts.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:border-primary/50 group">
                    {post.cover_image && (
                      <div className="relative h-64 overflow-hidden">
                        <img
                          src={post.cover_image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          <span>{post.published_at ? formatDate(post.published_at) : 'Draft'}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Eye className="w-4 h-4" />
                          <span>{post.view_count} views</span>
                        </div>
                      </div>
                      <h2 className="text-2xl font-bold group-hover:text-primary transition-colors">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="text-muted-foreground mt-2">{post.excerpt}</p>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2 flex-wrap">
                        {post.category && (
                          <Badge variant="secondary" className="gap-1">
                            <Tag className="w-3 h-3" />
                            {post.category}
                          </Badge>
                        )}
                        {post.tags?.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Newsletter Subscription */}
            <Card className="sticky top-4">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-bold">Subscribe to Newsletter</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Get the latest updates and stories delivered to your inbox
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubscribe} className="space-y-3">
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={subscribing}
                  />
                  <Button type="submit" className="w-full" disabled={subscribing}>
                    {subscribing ? 'Subscribing...' : 'Subscribe'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Categories */}
            {posts.length > 0 && (
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-bold">Categories</h3>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Array.from(new Set(posts.map((p) => p.category).filter(Boolean))).map(
                      (category) => (
                        <div
                          key={category}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <span className="font-medium">{category}</span>
                          <Badge variant="secondary">
                            {posts.filter((p) => p.category === category).length}
                          </Badge>
                        </div>
                      )
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Popular Tags */}
            {posts.length > 0 && (
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-bold">Popular Tags</h3>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(
                      new Set(posts.flatMap((p) => p.tags || []))
                    ).slice(0, 10).map((tag) => (
                      <Badge key={tag} variant="outline" className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
