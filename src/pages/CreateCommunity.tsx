import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { createCommunity } from '@/db/api';
import { ArrowLeft } from 'lucide-react';

export default function CreateCommunity() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const handleNameChange = (value: string) => {
    // Convert to lowercase and remove spaces/special chars
    const sanitized = value.toLowerCase().replace(/[^a-z0-9]/g, '');
    setName(sanitized);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a community name',
        variant: 'destructive',
      });
      return;
    }

    if (!displayName.trim()) {
      toast({
        title: 'Display name required',
        description: 'Please enter a display name',
        variant: 'destructive',
      });
      return;
    }

    if (name.length < 3) {
      toast({
        title: 'Name too short',
        description: 'Community name must be at least 3 characters',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSubmitting(true);
      const newCommunity = await createCommunity({
        name,
        display_name: displayName,
        description: description || undefined,
        icon_url: iconUrl || undefined,
        banner_url: bannerUrl || undefined,
      });

      toast({
        title: 'Community created!',
        description: `c/${name} has been created`,
      });

      navigate(`/community/c/${newCommunity.name}`);
    } catch (error: unknown) {
      console.error('Error creating community:', error);
      const errorMessage = error instanceof Error && error.message.includes('duplicate')
        ? 'A community with this name already exists'
        : 'Failed to create community';
      toast({
        title: 'Error',
        description: errorMessage,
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
          <h1 className="text-3xl font-bold mb-8">Create a Community</h1>

          <Card>
            <CardHeader>
              <p className="text-sm text-muted-foreground">
                Build and grow a community around topics you're passionate about
              </p>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Community Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">Community Name</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">c/</span>
                    <Input
                      id="name"
                      placeholder="movies"
                      value={name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      maxLength={21}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Lowercase letters and numbers only, no spaces. Cannot be changed later.
                  </p>
                </div>

                {/* Display Name */}
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input
                    id="displayName"
                    placeholder="Movies & TV Shows"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={50}
                  />
                  <p className="text-xs text-muted-foreground">
                    The name shown to users. Can include spaces and special characters.
                  </p>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="What is this community about?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    maxLength={500}
                  />
                  <p className="text-xs text-muted-foreground">
                    {description.length}/500 characters
                  </p>
                </div>

                {/* Icon URL */}
                <div className="space-y-2">
                  <Label htmlFor="iconUrl">Icon URL (optional)</Label>
                  <Input
                    id="iconUrl"
                    type="url"
                    placeholder="https://example.com/icon.jpg"
                    value={iconUrl}
                    onChange={(e) => setIconUrl(e.target.value)}
                  />
                  {iconUrl && (
                    <div className="mt-2">
                      <img
                        src={iconUrl}
                        alt="Icon preview"
                        className="w-16 h-16 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/64?text=Invalid';
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Banner URL */}
                <div className="space-y-2">
                  <Label htmlFor="bannerUrl">Banner URL (optional)</Label>
                  <Input
                    id="bannerUrl"
                    type="url"
                    placeholder="https://example.com/banner.jpg"
                    value={bannerUrl}
                    onChange={(e) => setBannerUrl(e.target.value)}
                  />
                  {bannerUrl && (
                    <div className="mt-2 rounded-lg overflow-hidden">
                      <img
                        src={bannerUrl}
                        alt="Banner preview"
                        className="w-full h-32 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/800x200?text=Invalid';
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="flex gap-3">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Creating...' : 'Create Community'}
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
