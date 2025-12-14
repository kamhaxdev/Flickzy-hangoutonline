import { useState } from "react";
import type { FC } from "react";
import { useNavigate } from "react-router-dom";
import { Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/FirebaseAuthContext";
import * as api from "@/db/api";

const CreateMovieRoom: FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [roomTitle, setRoomTitle] = useState("");
  const [movieUrl, setMovieUrl] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [watchNow, setWatchNow] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateRoom = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please login to create a room",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (!roomTitle.trim()) {
      toast({
        title: "Room title required",
        description: "Please enter a room title",
        variant: "destructive",
      });
      return;
    }

    if (!movieUrl.trim()) {
      toast({
        title: "Movie URL required",
        description: "Please enter a YouTube or streaming link",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);

    try {
      const newRoom = await api.createRoom(roomTitle, "movie", movieUrl);

      if (!newRoom) {
        throw new Error("Failed to create room");
      }

      toast({
        title: "Room created",
        description: `${roomTitle} is ready`,
      });

      navigate(`/movies?room=${newRoom.id}&video=${encodeURIComponent(movieUrl)}`);
    } catch (error: unknown) {
      console.error("Create room error:", error);
      toast({
        title: "Failed to create room",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      {/* Cinematic Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#1a1a1a] to-[#0a0a0a] -z-10" />

      {/* Main Form */}
      <div className="w-full max-w-[720px] space-y-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <Film className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground">
            Create Movie Room
          </h1>
          <p className="text-foreground/50 text-lg">
            Set up your watch party
          </p>
        </div>

        {/* Form */}
        <div className="space-y-8">
          {/* Room Title */}
          <div className="space-y-3">
            <Label htmlFor="room-title" className="text-base text-foreground/90">
              Room Title
            </Label>
            <Input
              id="room-title"
              placeholder="Friday Night Movie 🍿"
              value={roomTitle}
              onChange={(e) => setRoomTitle(e.target.value)}
              className="h-14 text-lg rounded-2xl border-0 bg-[#242424] focus-visible:ring-1 focus-visible:ring-primary/30"
            />
          </div>

          {/* Movie Source */}
          <div className="space-y-3">
            <Label htmlFor="movie-url" className="text-base text-foreground/90">
              Movie Source
            </Label>
            <Input
              id="movie-url"
              placeholder="Paste YouTube or streaming link..."
              value={movieUrl}
              onChange={(e) => setMovieUrl(e.target.value)}
              className="h-14 text-lg rounded-2xl border-0 bg-[#242424] focus-visible:ring-1 focus-visible:ring-primary/30"
            />
            <p className="text-sm text-foreground/40">
              We don't host content
            </p>
          </div>

          {/* Room Type */}
          <div className="flex items-center justify-between p-6 rounded-2xl bg-[#242424]">
            <div className="space-y-1">
              <Label htmlFor="room-type" className="text-base text-foreground/90">
                Private Room
              </Label>
              <p className="text-sm text-foreground/40">
                Only people with invite link can join
              </p>
            </div>
            <Switch
              id="room-type"
              checked={isPrivate}
              onCheckedChange={setIsPrivate}
            />
          </div>

          {/* Start Mode */}
          <div className="flex items-center justify-between p-6 rounded-2xl bg-[#242424]">
            <div className="space-y-1">
              <Label htmlFor="start-mode" className="text-base text-foreground/90">
                Watch Now
              </Label>
              <p className="text-sm text-foreground/40">
                Start immediately after creation
              </p>
            </div>
            <Switch
              id="start-mode"
              checked={watchNow}
              onCheckedChange={setWatchNow}
            />
          </div>

          {/* Primary CTA */}
          <Button
            onClick={handleCreateRoom}
            disabled={isCreating}
            className="w-full h-14 text-lg rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
            style={{
              boxShadow: '0 0 30px rgba(124, 58, 237, 0.2)',
            }}
          >
            {isCreating ? "Creating..." : "Create Movie Room"}
          </Button>

          {/* Secondary */}
          <div className="text-center">
            <button
              onClick={() => navigate("/movies")}
              className="text-foreground/50 hover:text-foreground/70 transition-colors text-sm"
            >
              Advanced settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateMovieRoom;
