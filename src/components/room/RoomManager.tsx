import { useState } from "react";
import type { FC } from "react";
import { useRoom } from "@/contexts/RoomContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Video, Users, LogOut, VideoOff, Copy, Check, Share2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

const RoomManager: FC = () => {
  const { currentRoom, createRoom, leaveRoom, toggleVideoCall } = useRoom();
  const [roomName, setRoomName] = useState("");
  const [userName, setUserName] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCreateRoom = () => {
    if (!roomName.trim() || !userName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both room name and your name",
        variant: "destructive",
      });
      return;
    }

    createRoom(roomName, userName);
    setIsDialogOpen(false);
    setRoomName("");
    setUserName("");
    toast({
      title: "🎉 Room Created",
      description: `Welcome to ${roomName}!`,
    });
  };

  const handleLeaveRoom = () => {
    leaveRoom();
    toast({
      title: "Left Room",
      description: "You have left the room",
    });
  };

  const handleToggleVideo = () => {
    toggleVideoCall();
    toast({
      title: currentRoom?.videoCallActive ? "Video Call Ended" : "Video Call Started",
      description: currentRoom?.videoCallActive 
        ? "Video call has been disabled" 
        : "Video call is now active across all sections",
    });
  };

  const handleCopyRoomCode = () => {
    if (currentRoom) {
      navigator.clipboard.writeText(currentRoom.id);
      setCopied(true);
      toast({
        title: "Room Code Copied",
        description: "Share this code with your friends to join",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareRoom = () => {
    if (currentRoom) {
      const roomUrl = `${window.location.origin}?roomId=${currentRoom.id}`;
      
      if (navigator.share) {
        navigator.share({
          title: `Join ${currentRoom.name} on Flickzy`,
          text: `Join my room on Flickzy! Room: ${currentRoom.name}`,
          url: roomUrl,
        }).catch(() => {
          // Fallback to copy
          navigator.clipboard.writeText(roomUrl);
          toast({
            title: "Link Copied",
            description: "Share this link with your friends",
          });
        });
      } else {
        navigator.clipboard.writeText(roomUrl);
        toast({
          title: "Link Copied",
          description: "Share this link with your friends",
        });
      }
    }
  };

  if (currentRoom) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-lg">
            <div className="flex items-center gap-2">
              <span>🎬</span>
              <span>{currentRoom.name}</span>
            </div>
            <Badge variant="secondary" className="rounded-full">
              <Users className="w-3 h-3 mr-1" />
              {currentRoom.participants.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Room Code Display */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Room Code</label>
            <div className="flex gap-2">
              <Input
                value={currentRoom.id}
                readOnly
                className="rounded-full text-xs font-mono bg-muted/50"
              />
              <Button
                onClick={handleCopyRoomCode}
                variant="outline"
                size="sm"
                className="rounded-full flex-shrink-0"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Participants */}
          <div className="flex flex-wrap gap-2">
            {currentRoom.participants.map((participant) => (
              <Badge key={participant.id} variant="outline" className="rounded-full">
                👤 {participant.name}
              </Badge>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={handleToggleVideo}
              variant={currentRoom.videoCallActive ? "default" : "outline"}
              className="flex-1 rounded-full"
              size="sm"
            >
              {currentRoom.videoCallActive ? (
                <>
                  <Video className="w-4 h-4 mr-2" />
                  Video On
                </>
              ) : (
                <>
                  <VideoOff className="w-4 h-4 mr-2" />
                  Video Off
                </>
              )}
            </Button>
            <Button
              onClick={handleShareRoom}
              variant="outline"
              className="rounded-full"
              size="sm"
            >
              <Share2 className="w-4 h-4" />
            </Button>
          </div>

          <Button
            onClick={handleLeaveRoom}
            variant="outline"
            className="w-full rounded-full"
            size="sm"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Leave Room
          </Button>

          {currentRoom.currentActivity && (
            <div className="text-xs text-muted-foreground text-center pt-2 border-t border-border/50">
              Currently in: <span className="font-semibold capitalize">{currentRoom.currentActivity}</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button className="w-full rounded-full" variant="outline">
          <Users className="w-4 h-4 mr-2" />
          Create Room
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a Room</DialogTitle>
          <DialogDescription>
            Create a room to watch movies, listen to music, and play games together with friends
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Room Name</label>
            <Input
              placeholder="e.g., Movie Night, Chill Session"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="rounded-full"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Your Name</label>
            <Input
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="rounded-full"
            />
          </div>
          <Button onClick={handleCreateRoom} className="w-full rounded-full">
            Create Room
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RoomManager;
