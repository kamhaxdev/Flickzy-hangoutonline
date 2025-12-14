import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getCommunities, getAllPosts } from '@/db/api';
import type { Community as CommunityType, CommunityPostWithDetails } from '@/types/types';
import { Users, MessageSquare, TrendingUp, Plus, ArrowUp, ArrowDown, ExternalLink, Image as ImageIcon } from 'lucide-react';

export default function Community() {
  const [communities, setCommunities] = useState<CommunityType[]>([]);
  const [posts, setPosts] = useState<CommunityPostWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [communitiesData, postsData] = await Promise.all([
        getCommunities(),
        getAllPosts(),
      ]);
      setCommunities(communitiesData);
      setPosts(postsData);
    } catch (error) {
      console.error('Error loading community data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load community data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const getPostScore = (post: CommunityPostWithDetails) => {
    return post.upvotes - post.downvotes;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
        <div className="container mx-auto px-4 py-16 xl:py-24 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Flickzy Community</span>
            </div>
            <h1 className="text-4xl xl:text-6xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Connect, Share, Discuss
            </h1>
            <p className="text-lg xl:text-xl text-muted-foreground max-w-2xl mx-auto">
              Join communities, share your thoughts, and connect with fellow Flickzy users
            </p>
            <Link to="/community/create-post">
              <Button size="lg" className="gap-2">
                <Plus className="w-5 h-5" />
                Create Post
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main Feed */}
          <div className="xl:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Latest Posts</h2>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Hot
                </Button>
              </div>
            </div>

            {loading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center gap-1">
                          <Skeleton className="w-10 h-10 bg-muted" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-6 w-3/4 bg-muted" />
                          <Skeleton className="h-4 w-full bg-muted" />
                          <Skeleton className="h-4 w-1/2 bg-muted" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : posts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No posts yet. Be the first to create one!</p>
                </CardContent>
              </Card>
            ) : (
              posts.map((post) => (
                <Link key={post.id} to={`/community/post/${post.id}`}>
                  <Card className="hover:shadow-lg transition-all duration-300 hover:border-primary/50 group">
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        {/* Vote Section */}
                        <div className="flex flex-col items-center gap-1 min-w-[40px]">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ArrowUp className="w-5 h-5" />
                          </Button>
                          <span className="text-sm font-bold">
                            {getPostScore(post)}
                          </span>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ArrowDown className="w-5 h-5" />
                          </Button>
                        </div>

                        {/* Post Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                            <Link
                              to={`/community/c/${post.community?.name}`}
                              className="font-medium hover:text-primary"
                              onClick={(e) => e.stopPropagation()}
                            >
                              c/{post.community?.name}
                            </Link>
                            <span>•</span>
                            <span>Posted by {post.author?.username || 'Anonymous'}</span>
                            <span>•</span>
                            <span>{formatTimeAgo(post.created_at)}</span>
                          </div>

                          <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">
                            {post.title}
                          </h3>

                          {post.content && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {post.content}
                            </p>
                          )}

                          {post.post_type === 'link' && post.link_url && (
                            <div className="flex items-center gap-2 text-sm text-primary mb-3">
                              <ExternalLink className="w-4 h-4" />
                              <span className="truncate">{post.link_url}</span>
                            </div>
                          )}

                          {post.post_type === 'image' && post.image_url && (
                            <div className="mb-3 rounded-lg overflow-hidden max-h-96">
                              <img
                                src={post.image_url}
                                alt={post.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <MessageSquare className="w-4 h-4" />
                              <span>{post.comment_count} comments</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {post.post_type}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Communities List */}
            <Card className="sticky top-4">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">Communities</h3>
                  <Link to="/community/create">
                    <Button variant="ghost" size="sm">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full bg-muted" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {communities.map((community) => (
                      <Link
                        key={community.id}
                        to={`/community/c/${community.name}`}
                        className="block"
                      >
                        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group">
                          {community.icon_url ? (
                            <img
                              src={community.icon_url}
                              alt={community.display_name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-bold text-primary">
                                {community.display_name.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium truncate group-hover:text-primary transition-colors">
                              {community.display_name}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {community.member_count} members • {community.post_count} posts
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Community Guidelines */}
            <Card>
              <CardHeader>
                <h3 className="text-xl font-bold">Community Guidelines</h3>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>• Be respectful and kind to others</p>
                <p>• No spam or self-promotion</p>
                <p>• Stay on topic in communities</p>
                <p>• Report inappropriate content</p>
                <p>• Have fun and enjoy!</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
