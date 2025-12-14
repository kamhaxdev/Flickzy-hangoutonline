import { useState, useEffect, useCallback } from "react";
import type { FC } from "react";
import { Search, Play, Pause, Video, VideoOff, LogOut, Loader2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useRoom } from "@/contexts/RoomContext";
import RoomManager from "@/components/room/RoomManager";
import ActivitySwitcher from "@/components/room/ActivitySwitcher";
import VideoCallGrid from "@/components/room/VideoCallGrid";

interface SearchResult {
  id: string;
  title: string;
  artist: string;
  thumbnail: string;
  videoId: string;
}

const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const MUSIC_CAT_IMAGE = "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9lyndubr4.jpg";

const Music: FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [currentSong, setCurrentSong] = useState<SearchResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const { toast } = useToast();
  const { currentRoom, updateActivity, leaveRoom } = useRoom();

  useEffect(() => {
    updateActivity("music");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const searchMusic = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === "your_youtube_api_key_here") {
      toast({
        title: "API Key Required",
        description: "Please add your YouTube API key to .env file",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
          query + " music"
        )}&type=video&videoCategoryId=10&maxResults=50&key=${YOUTUBE_API_KEY}`
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || "Failed to search music");
      }

      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        setSearchResults([]);
        return;
      }

      const results: SearchResult[] = data.items.map((item: unknown) => ({
        id: (item as { id: { videoId: string } }).id.videoId,
        title: (item as { snippet: { title: string } }).snippet.title,
        artist: (item as { snippet: { channelTitle: string } }).snippet.channelTitle,
        thumbnail: (item as { snippet: { thumbnails: { medium: { url: string } } } }).snippet.thumbnails.medium.url,
        videoId: (item as { id: { videoId: string } }).id.videoId,
      }));

      setSearchResults(results);
    } catch (error: unknown) {
      console.error("Search error:", error);
      toast({
        title: "Search Failed",
        description: (error as Error).message || "Please check your API key and try again",
        variant: "destructive",
      });
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [toast]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (searchQuery.trim()) {
        searchMusic(searchQuery);
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery, searchMusic]);

  const playSong = (song: SearchResult) => {
    setCurrentSong(song);
    setIsPlaying(true);
    toast({
      title: "Now playing",
      description: song.title,
    });
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleLeaveRoom = () => {
    leaveRoom();
    toast({
      title: "Left room",
      description: "You have left the music room",
    });
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 xl:px-8 py-12 space-y-12">
        {/* Hero Section - Calm & Centered */}
        <div className="text-center space-y-6 py-8">
          <h1 className="text-6xl font-bold text-foreground tracking-tight" style={{ 
            textShadow: '0 0 20px rgba(124, 58, 237, 0.15), 0 0 40px rgba(124, 58, 237, 0.1)'
          }}>
            MUSIC
          </h1>
          <p className="text-lg text-foreground/50 max-w-xl mx-auto">
            Search and play together
          </p>
        </div>

        {/* Main Search - Primary Focus */}
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <Input
              placeholder="Search songs, artists, albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-14 text-lg rounded-2xl border-0 bg-[#242424] shadow-inner placeholder:text-foreground/40 focus-visible:ring-1 focus-visible:ring-primary/30"
            />
            {isSearching && (
              <Loader2 className="w-5 h-5 animate-spin absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40" />
            )}
            {!isSearching && (
              <Search className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Main Content Area */}
          <div className="xl:col-span-3 space-y-8">
            {/* Search Results - Clean List View */}
            {searchResults.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground/90">
                  Results
                </h2>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-2 pr-4">
                    {searchResults.map((song) => (
                      <div
                        key={song.id}
                        onClick={() => playSong(song)}
                        className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/30 cursor-pointer transition-all group"
                      >
                        <img
                          src={song.thumbnail}
                          alt={song.title}
                          className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                            {song.title}
                          </h3>
                          <p className="text-sm text-foreground/50 line-clamp-1">
                            {song.artist}
                          </p>
                        </div>
                        <Play className="w-5 h-5 text-foreground/30 group-hover:text-primary transition-colors flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}

            {/* Empty State */}
            {!searchQuery && searchResults.length === 0 && (
              <div className="text-center py-20 space-y-4">
                <img 
                  src={MUSIC_CAT_IMAGE} 
                  alt="Music" 
                  className="w-16 h-16 rounded-xl object-cover mx-auto opacity-50"
                />
                <p className="text-foreground/40">
                  Nothing playing yet
                </p>
              </div>
            )}

            {/* No Results */}
            {!isSearching && searchQuery && searchResults.length === 0 && (
              <div className="text-center py-20 space-y-4">
                <Search className="w-16 h-16 mx-auto text-foreground/20" />
                <p className="text-foreground/40">
                  No results found
                </p>
              </div>
            )}
          </div>

          {/* Sidebar - Room Info */}
          <div className="xl:col-span-1 space-y-6">
            <RoomManager />
            
            {currentRoom && (
              <>
                <ActivitySwitcher />
                
                <VideoCallGrid />
                
                <Card className="border-0 bg-[#1a1a1a] shadow-lg">
                  <CardContent className="p-4 space-y-3">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-foreground">
                        {currentRoom.name}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-foreground/50">
                        <Users className="w-4 h-4" />
                        <span>{currentRoom.participants.length} participant{currentRoom.participants.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    {currentRoom.currentActivity && (
                      <Badge variant="secondary" className="rounded-full">
                        Currently: {currentRoom.currentActivity}
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Player Bar - Sticky Bottom */}
      {currentSong && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#242424] border-t border-border/20 shadow-lg z-50">
          <div className="max-w-7xl mx-auto px-6 xl:px-8 py-4">
            <div className="flex items-center justify-between gap-6">
              {/* Song Info */}
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <img
                  src={currentSong.thumbnail}
                  alt={currentSong.title}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-sm text-foreground line-clamp-1">
                    {currentSong.title}
                  </h4>
                  <p className="text-xs text-foreground/50 line-clamp-1">
                    {currentSong.artist}
                  </p>
                </div>
              </div>

              {/* Controls - Centered */}
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={togglePlayPause}
                  className="h-10 w-10 rounded-full hover:bg-muted/50"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowVideo(!showVideo)}
                  className="h-10 w-10 rounded-full hover:bg-muted/50"
                >
                  {showVideo ? (
                    <Video className="h-5 w-5" />
                  ) : (
                    <VideoOff className="h-5 w-5" />
                  )}
                </Button>
                {currentRoom && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLeaveRoom}
                    className="rounded-full hover:bg-muted/50"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Leave
                  </Button>
                )}
              </div>
            </div>

            {/* Video Player */}
            {showVideo && (
              <div className="mt-4 aspect-video rounded-lg overflow-hidden bg-black max-w-2xl mx-auto">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${currentSong.videoId}?autoplay=${isPlaying ? 1 : 0}`}
                  title={currentSong.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Music;
