import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getPostById, getPostComments, createComment, voteOnPost, voteOnComment } from '@/db/api';
import type { CommunityPostWithDetails, PostCommentWithDetails } from '@/types/types';
import { ArrowLeft, ArrowUp, ArrowDown, MessageSquare, ExternalLink, Send } from 'lucide-react';

export default function PostDetail() {
  const { postId } = useParams<{ postId: string }>();
  const [post, setPost] = useState<CommunityPostWithDetails | null>(null);
  const [comments, setComments] = useState<PostCommentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (postId) {
      loadPostData();
    }
  }, [postId]);

  const loadPostData = async () => {
    if (!postId) return;
    
    try {
      setLoading(true);
      const [postData, commentsData] = await Promise.all([
        getPostById(postId),
        getPostComments(postId),
      ]);
      setPost(postData);
      setComments(commentsData);
    } catch (error) {
      console.error('Error loading post:', error);
      toast({
        title: 'Error',
        description: 'Failed to load post',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    if (!postId) return;
    
    try {
      const userId = 'anonymous-' + Math.random().toString(36).substr(2, 9);
      await voteOnPost(postId, userId, voteType);
      await loadPostData();
    } catch (error) {
      console.error('Error voting:', error);
      toast({
        title: 'Error',
        description: 'Failed to vote',
        variant: 'destructive',
      });
    }
  };

  const handleCommentVote = async (commentId: string, voteType: 'upvote' | 'downvote') => {
    try {
      const userId = 'anonymous-' + Math.random().toString(36).substr(2, 9);
      await voteOnComment(commentId, userId, voteType);
      await loadPostData();
    } catch (error) {
      console.error('Error voting on comment:', error);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !postId) return;

    try {
      setSubmitting(true);
      await createComment({
        post_id: postId,
        content: commentText,
        parent_comment_id: replyTo || undefined,
      });
      setCommentText('');
      setReplyTo(null);
      await loadPostData();
      toast({
        title: 'Comment posted!',
        description: 'Your comment has been added',
      });
    } catch (error) {
      console.error('Error posting comment:', error);
      toast({
        title: 'Error',
        description: 'Failed to post comment',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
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

  const getPostScore = (upvotes: number, downvotes: number) => upvotes - downvotes;

  const CommentItem = ({ comment, depth = 0 }: { comment: PostCommentWithDetails; depth?: number }) => (
    <div className={`${depth > 0 ? 'ml-8 mt-4' : 'mt-4'}`}>
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="flex flex-col items-center gap-1 min-w-[32px]">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => handleCommentVote(comment.id, 'upvote')}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <span className="text-xs font-bold">
                {getPostScore(comment.upvotes, comment.downvotes)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => handleCommentVote(comment.id, 'downvote')}
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <span className="font-medium">{comment.author?.username || 'Anonymous'}</span>
                <span>•</span>
                <span>{formatTimeAgo(comment.created_at)}</span>
              </div>
              <p className="text-sm mb-2">{comment.content}</p>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setReplyTo(comment.id)}
              >
                Reply
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-2">
          {comment.replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8 bg-muted" />
          <div className="max-w-4xl mx-auto space-y-4">
            <Skeleton className="h-64 w-full bg-muted" />
            <Skeleton className="h-32 w-full bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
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
              <p className="text-muted-foreground">Post not found</p>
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

        <div className="max-w-4xl mx-auto space-y-6">
          {/* Post Card */}
          <Card>
            <CardContent className="p-6">
              <div className="flex gap-4">
                {/* Vote Section */}
                <div className="flex flex-col items-center gap-2 min-w-[48px]">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-10 w-10 p-0"
                    onClick={() => handleVote('upvote')}
                  >
                    <ArrowUp className="w-6 h-6" />
                  </Button>
                  <span className="text-lg font-bold">
                    {getPostScore(post.upvotes, post.downvotes)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-10 w-10 p-0"
                    onClick={() => handleVote('downvote')}
                  >
                    <ArrowDown className="w-6 h-6" />
                  </Button>
                </div>

                {/* Post Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <Link
                      to={`/community/c/${post.community?.name}`}
                      className="font-medium hover:text-primary"
                    >
                      c/{post.community?.name}
                    </Link>
                    <span>•</span>
                    <span>Posted by {post.author?.username || 'Anonymous'}</span>
                    <span>•</span>
                    <span>{formatTimeAgo(post.created_at)}</span>
                  </div>

                  <h1 className="text-3xl font-bold mb-4">{post.title}</h1>

                  {post.content && (
                    <p className="text-base mb-4 whitespace-pre-wrap">{post.content}</p>
                  )}

                  {post.post_type === 'link' && post.link_url && (
                    <a
                      href={post.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-primary hover:underline mb-4"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{post.link_url}</span>
                    </a>
                  )}

                  {post.post_type === 'image' && post.image_url && (
                    <div className="mb-4 rounded-lg overflow-hidden">
                      <img
                        src={post.image_url}
                        alt={post.title}
                        className="w-full h-auto"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.comment_count} comments</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comment Form */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-bold mb-4">
                {replyTo ? 'Reply to comment' : 'Add a comment'}
              </h3>
              <div className="space-y-3">
                <Textarea
                  placeholder="What are your thoughts?"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={4}
                />
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleSubmitComment}
                    disabled={!commentText.trim() || submitting}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {submitting ? 'Posting...' : 'Post Comment'}
                  </Button>
                  {replyTo && (
                    <Button variant="outline" onClick={() => setReplyTo(null)}>
                      Cancel Reply
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments */}
          <div>
            <h3 className="text-xl font-bold mb-4">
              Comments ({comments.length})
            </h3>
            {comments.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No comments yet. Be the first!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {comments.map((comment) => (
                  <CommentItem key={comment.id} comment={comment} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
