import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getCommunities, createPost } from '@/db/api';
import type { Community as CommunityType } from '@/types/types';
import { FileText, Link as LinkIcon, Image, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CreatePost() {
  const navigate = useNavigate();
  const [communities, setCommunities] = useState<CommunityType[]>([]);
  const [selectedCommunity, setSelectedCommunity] = useState('');
  const [postType, setPostType] = useState<'text' | 'link' | 'image'>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadCommunities();
  }, []);

  const loadCommunities = async () => {
    try {
      const data = await getCommunities();
      setCommunities(data);
      if (data.length > 0) {
        setSelectedCommunity(data[0].id);
      }
    } catch (error) {
      console.error('Error loading communities:', error);
      toast({
        title: 'Error',
        description: 'Failed to load communities',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast({
        title: 'Title required',
        description: 'Please enter a post title',
        variant: 'destructive',
      });
      return;
    }

    if (!selectedCommunity) {
      toast({
        title: 'Community required',
        description: 'Please select a community',
        variant: 'destructive',
      });
      return;
    }

    if (postType === 'text' && !content.trim()) {
      toast({
        title: 'Content required',
        description: 'Please enter post content',
        variant: 'destructive',
      });
      return;
    }

    if (postType === 'link' && !linkUrl.trim()) {
      toast({
        title: 'URL required',
        description: 'Please enter a link URL',
        variant: 'destructive',
      });
      return;
    }

    if (postType === 'image' && !imageUrl.trim()) {
      toast({
        title: 'Image URL required',
        description: 'Please enter an image URL',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSubmitting(true);
      const newPost = await createPost({
        community_id: selectedCommunity,
        title,
        content: postType === 'text' ? content : undefined,
        post_type: postType,
        link_url: postType === 'link' ? linkUrl : undefined,
        image_url: postType === 'image' ? imageUrl : undefined,
      });

      toast({
        title: 'Post created!',
        description: 'Your post has been published',
      });

      navigate(`/community/post/${newPost.id}`);
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: 'Error',
        description: 'Failed to create post',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        <Link to="/community">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Community
          </Button>
        </Link>

        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Create a Post</h1>

          <Card>
            <CardHeader>
              <div className="flex gap-2">
                <Button
                  variant={postType === 'text' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPostType('text')}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Text
                </Button>
                <Button
                  variant={postType === 'link' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPostType('link')}
                >
                  <LinkIcon className="w-4 h-4 mr-2" />
                  Link
                </Button>
                <Button
                  variant={postType === 'image' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPostType('image')}
                >
                  <Image className="w-4 h-4 mr-2" />
                  Image
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Community Selection */}
                <div className="space-y-2">
                  <Label htmlFor="community">Community</Label>
                  <Select value={selectedCommunity} onValueChange={setSelectedCommunity}>
                    <SelectTrigger id="community">
                      <SelectValue placeholder="Select a community" />
                    </SelectTrigger>
                    <SelectContent>
                      {communities.map((community) => (
                        <SelectItem key={community.id} value={community.id}>
                          {community.display_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Enter a descriptive title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={300}
                  />
                </div>

                {/* Content based on post type */}
                {postType === 'text' && (
                  <div className="space-y-2">
                    <Label htmlFor="content">Content</Label>
                    <Textarea
                      id="content"
                      placeholder="What's on your mind?"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      rows={10}
                    />
                  </div>
                )}

                {postType === 'link' && (
                  <div className="space-y-2">
                    <Label htmlFor="link">URL</Label>
                    <Input
                      id="link"
                      type="url"
                      placeholder="https://example.com"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                    />
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="link-description">Description (optional)</Label>
                      <Textarea
                        id="link-description"
                        placeholder="Add a description for your link"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                )}

                {postType === 'image' && (
                  <div className="space-y-2">
                    <Label htmlFor="image">Image URL</Label>
                    <Input
                      id="image"
                      type="url"
                      placeholder="https://example.com/image.jpg"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                    />
                    {imageUrl && (
                      <div className="mt-4 rounded-lg overflow-hidden border">
                        <img
                          src={imageUrl}
                          alt="Preview"
                          className="w-full h-auto"
                          onError={(e) => {
                            e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Invalid+Image+URL';
                          }}
                        />
                      </div>
                    )}
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="image-description">Description (optional)</Label>
                      <Textarea
                        id="image-description"
                        placeholder="Add a description for your image"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <div className="flex gap-3">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Creating...' : 'Create Post'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/community')}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
