import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getCommunityByName, getCommunityPosts } from '@/db/api';
import type { Community as CommunityType, CommunityPostWithDetails } from '@/types/types';
import { Users, MessageSquare, Plus, ArrowUp, ArrowDown, ArrowLeft, ExternalLink } from 'lucide-react';

export default function CommunityDetail() {
  const { communityName } = useParams<{ communityName: string }>();
  const [community, setCommunity] = useState<CommunityType | null>(null);
  const [posts, setPosts] = useState<CommunityPostWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (communityName) {
      loadCommunityData();
    }
  }, [communityName]);

  const loadCommunityData = async () => {
    if (!communityName) return;

    try {
      setLoading(true);
      const communityData = await getCommunityByName(communityName);
      if (!communityData) {
        toast({
          title: 'Not found',
          description: 'Community not found',
          variant: 'destructive',
        });
        return;
      }
      setCommunity(communityData);
      const postsData = await getCommunityPosts(communityData.id);
      setPosts(postsData);
    } catch (error) {
      console.error('Error loading community:', error);
      toast({
        title: 'Error',
        description: 'Failed to load community',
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8 bg-muted" />
          <Skeleton className="h-48 w-full mb-8 bg-muted" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-8">
          <Link to="/community">
            <Button variant="ghost" className="mb-8">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Community
            </Button>
          </Link>
          <Card className="max-w-4xl mx-auto">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Community not found</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        <Link to="/community">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Community
          </Button>
        </Link>

        {/* Community Header */}
        <Card className="mb-8">
          {community.banner_url && (
            <div className="h-48 overflow-hidden">
              <img
                src={community.banner_url}
                alt={community.display_name}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <CardHeader>
            <div className="flex items-start gap-4">
              {community.icon_url ? (
                <img
                  src={community.icon_url}
                  alt={community.display_name}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary">
                    {community.display_name.charAt(0)}
                  </span>
                </div>
              )}
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{community.display_name}</h1>
                <p className="text-muted-foreground mb-4">c/{community.name}</p>
                {community.description && (
                  <p className="text-sm mb-4">{community.description}</p>
                )}
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>{community.member_count} members</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    <span>{community.post_count} posts</span>
                  </div>
                </div>
              </div>
              <Link to="/community/create-post">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Post
                </Button>
              </Link>
            </div>
          </CardHeader>
        </Card>

        {/* Posts */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Posts</h2>
          
          {posts.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">No posts yet in this community</p>
                <Link to="/community/create-post">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create the first post
                  </Button>
                </Link>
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
      </div>
    </div>
  );
}
