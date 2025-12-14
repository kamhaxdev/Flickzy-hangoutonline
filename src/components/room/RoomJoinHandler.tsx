import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { useRoom } from "@/contexts/RoomContext";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const RoomJoinHandler = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { joinRoom, currentRoom } = useRoom();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [userName, setUserName] = useState("");
  const [roomIdToJoin, setRoomIdToJoin] = useState<string | null>(null);

  useEffect(() => {
    const roomId = searchParams.get("roomId") || searchParams.get("room");
    
    // Only handle on home page, not on /movies or other pages
    if (roomId && location.pathname === "/" && !currentRoom) {
      // Check if it's a Movies room (from Supabase) - redirect to /movies
      // Movies rooms are UUIDs, RoomContext rooms are 6-char codes
      if (roomId.length > 10) {
        // This is a Movies room, redirect to /movies with room param
        navigate(`/movies?room=${roomId}`);
      } else {
        // This is a RoomContext room, show join dialog
        setRoomIdToJoin(roomId);
        setShowJoinDialog(true);
      }
    } else if (roomId && currentRoom?.id === roomId) {
      // Already in this room, clear params
      searchParams.delete("roomId");
      searchParams.delete("room");
      setSearchParams(searchParams);
    }
  }, [searchParams, currentRoom, setSearchParams, navigate, location]);

  const handleJoinRoom = () => {
    if (!userName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name to join the room",
        variant: "destructive",
      });
      return;
    }

    if (roomIdToJoin) {
      joinRoom(roomIdToJoin, userName);
      setShowJoinDialog(false);
      
      // Clear URL params
      searchParams.delete("roomId");
      searchParams.delete("room");
      setSearchParams(searchParams);
      
      // Navigate to movies page
      navigate("/movies");
      
      toast({
        title: "🎉 Joined Room",
        description: "You have successfully joined the room!",
      });
    }
  };

  const handleCancel = () => {
    setShowJoinDialog(false);
    searchParams.delete("roomId");
    searchParams.delete("room");
    setSearchParams(searchParams);
  };

  return (
    <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Join Room</DialogTitle>
          <DialogDescription>
            Enter your name to join this Flickzy room
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Your Name</label>
            <Input
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleJoinRoom();
                }
              }}
              className="rounded-full"
              autoFocus
            />
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={handleJoinRoom} 
              className="flex-1 rounded-full"
            >
              Join Room
            </Button>
            <Button 
              onClick={handleCancel} 
              variant="outline" 
              className="flex-1 rounded-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RoomJoinHandler;
