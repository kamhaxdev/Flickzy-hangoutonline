import { FC, useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Video, VideoOff, Volume2, VolumeX, UserPlus } from "lucide-react";
import { useRoom } from "@/contexts/RoomContext";

interface VideoCallGridProps {
  className?: string;
}

const VideoCallGrid: FC<VideoCallGridProps> = ({ className = "" }) => {
  const { currentRoom } = useRoom();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (currentRoom?.videoCallActive && isVideoOn) {
      // Request camera access with lower quality for better performance
      navigator.mediaDevices
        .getUserMedia({ 
          video: { 
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 15, max: 24 }
          }, 
          audio: !isMuted 
        })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setCameraError(null);
        })
        .catch((error) => {
          console.error("Error accessing camera:", error);
          if (error.name === "NotAllowedError") {
            setCameraError("Camera access denied. Please allow camera in your browser settings.");
          } else if (error.name === "NotFoundError") {
            setCameraError("No camera found. Please connect a camera.");
          } else {
            setCameraError("Unable to access camera. Please check your browser permissions.");
          }
        });
    }

    return () => {
      // Cleanup: stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [currentRoom?.videoCallActive, isVideoOn, isMuted]);

  if (!currentRoom?.videoCallActive) {
    return null;
  }

  const participants = currentRoom.participants || [];
  const maxDisplayParticipants = 3; // Show max 3 grids (2 participants + 1 add button)

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground/70">
          Video Call ({participants.length})
        </h3>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsMuted(!isMuted)}
            variant="outline"
            size="sm"
            className="rounded-full h-8 w-8 p-0"
          >
            {isMuted ? (
              <MicOff className="h-4 w-4 text-destructive" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </Button>
          <Button
            onClick={() => setIsVideoOn(!isVideoOn)}
            variant="outline"
            size="sm"
            className="rounded-full h-8 w-8 p-0"
          >
            {isVideoOn ? (
              <Video className="h-4 w-4" />
            ) : (
              <VideoOff className="h-4 w-4 text-destructive" />
            )}
          </Button>
          <Button
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            variant="outline"
            size="sm"
            className="rounded-full h-8 w-8 p-0"
          >
            {isSpeakerOn ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-destructive" />
            )}
          </Button>
        </div>
      </div>

      {cameraError && (
        <div className="text-xs text-destructive bg-destructive/10 p-2 rounded-lg">
          {cameraError}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {/* Display participants (max 5) */}
        {participants.slice(0, 5).map((participant, index) => (
          <Card
            key={participant.id}
            className="relative overflow-hidden bg-muted/20 border-border/50"
          >
            <div className="aspect-video relative bg-gradient-to-br from-primary/10 to-primary/5">
              {index === 0 && isVideoOn && !cameraError ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-xl font-bold text-primary">
                      {participant.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
              )}
              
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                <Badge variant="secondary" className="rounded-full backdrop-blur-sm bg-background/80 text-xs">
                  {participant.name}
                </Badge>
                <div className="flex gap-1">
                  {index === 0 && isMuted && (
                    <div className="w-5 h-5 rounded-full bg-destructive/80 flex items-center justify-center">
                      <MicOff className="w-3 h-3 text-white" />
                    </div>
                  )}
                  {index === 0 && !isVideoOn && (
                    <div className="w-5 h-5 rounded-full bg-destructive/80 flex items-center justify-center">
                      <VideoOff className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}

        {/* Add Person Placeholder - Always show */}
        <Card className="relative overflow-hidden bg-muted/10 border-border/50 border-dashed hover:bg-muted/20 transition-colors cursor-pointer">
          <div className="aspect-video relative flex items-center justify-center">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <UserPlus className="w-6 h-6 text-primary/50" />
              </div>
              <p className="text-xs text-muted-foreground">Invite</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default VideoCallGrid;
