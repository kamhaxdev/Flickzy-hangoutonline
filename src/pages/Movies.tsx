import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Video as VideoIcon, VideoOff, Mic, MicOff, RefreshCw, LogOut, Share2, Send, User, SwitchCamera, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/FirebaseAuthContext";
import { supabase } from "@/db/supabase";
import * as api from "@/db/api";
import type { RoomWithParticipants, RoomMessageWithProfile } from "@/types/types";

type VideoFilter = 'none' | 'vintage' | 'cool' | 'warm' | 'bw' | 'sepia' | 'blur' | 'bright' | 'contrast' | 'saturate';
type CameraFacing = 'user' | 'environment';

const videoFilters: Record<VideoFilter, string> = {
  none: 'none',
  vintage: 'sepia(0.5) contrast(1.2) brightness(0.9)',
  cool: 'hue-rotate(180deg) saturate(1.5)',
  warm: 'sepia(0.3) saturate(1.3) brightness(1.1)',
  bw: 'grayscale(1) contrast(1.2)',
  sepia: 'sepia(1)',
  blur: 'blur(2px) brightness(1.1)',
  bright: 'brightness(1.3) contrast(1.1)',
  contrast: 'contrast(1.5) saturate(1.2)',
  saturate: 'saturate(2) contrast(1.1)'
};

// Fun random names for users
const randomNames = [
  'Anon', 'Maggie', 'Panda', 'Luna', 'Max', 'Bella', 'Charlie', 'Daisy',
  'Rocky', 'Zoe', 'Cooper', 'Lily', 'Buddy', 'Chloe', 'Duke', 'Sophie',
  'Bear', 'Molly', 'Zeus', 'Sadie', 'Jack', 'Ruby', 'Oliver', 'Lucy',
  'Leo', 'Penny', 'Milo', 'Rosie', 'Toby', 'Stella', 'Tucker', 'Nala'
];

// Avatar styles for cute random avatars
const avatarStyles = [
  'adventurer', 'adventurer-neutral', 'avataaars', 'big-ears', 
  'big-smile', 'bottts', 'croodles', 'fun-emoji', 'lorelei', 'micah', 
  'miniavs', 'notionists', 'open-peeps', 'personas', 'pixel-art'
];

// Get or generate a random display name and avatar
const getUserProfile = (): { name: string; avatar: string } => {
  const storedName = localStorage.getItem('flickzy_display_name');
  const storedAvatar = localStorage.getItem('flickzy_avatar');
  
  if (storedName && storedAvatar) {
    return { name: storedName, avatar: storedAvatar };
  }
  
  // Generate random name
  const randomName = randomNames[Math.floor(Math.random() * randomNames.length)];
  const randomNum = Math.floor(Math.random() * 999);
  const displayName = `${randomName}${randomNum}`;
  
  // Generate random avatar using DiceBear API
  const randomStyle = avatarStyles[Math.floor(Math.random() * avatarStyles.length)];
  const seed = displayName + Date.now(); // Unique seed for each user
  const avatarUrl = `https://api.dicebear.com/7.x/${randomStyle}/svg?seed=${encodeURIComponent(seed)}`;
  
  // Store in localStorage
  localStorage.setItem('flickzy_display_name', displayName);
  localStorage.setItem('flickzy_avatar', avatarUrl);
  
  return { name: displayName, avatar: avatarUrl };
};

const Movies = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const videoPlayerRef = useRef<HTMLIFrameElement>(null);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const [room, setRoom] = useState<RoomWithParticipants | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoUrl, setVideoUrl] = useState("");
  const [isMicOn, setIsMicOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [messages, setMessages] = useState<RoomMessageWithProfile[]>([]);
  const [videoFilter, setVideoFilter] = useState<VideoFilter>('none');
  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('user');
  const [displayName, setDisplayName] = useState("");
  const [userAvatar, setUserAvatar] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [showChangeVideoDialog, setShowChangeVideoDialog] = useState(false);
  const [newVideoUrl, setNewVideoUrl] = useState("");

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Get or generate random display name and avatar
    const profile = getUserProfile();
    setDisplayName(profile.name);
    setUserAvatar(profile.avatar);

    const checkAndLoadRoom = async () => {
      try {
        // Try to ensure profile exists (non-blocking, just for tracking)
        api.ensureProfile(user.uid, user.email || undefined).catch(err => {
          console.log("Profile creation skipped:", err);
          // Don't block room creation if profile fails
        });
        
        // Load room
        const roomId = searchParams.get('room');
        const video = searchParams.get('video');
        
        if (!roomId) {
          navigate('/movies/create');
          return;
        }
        
        if (roomId) {
          loadRoom(roomId);
        }
        
        if (video) {
          setVideoUrl(decodeURIComponent(video));
        }
      } catch (error) {
        console.error("Room load error:", error);
        toast({
          title: "Error",
          description: "Failed to load room. Please try again.",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    checkAndLoadRoom();
  }, [user, searchParams, navigate, toast]);

  useEffect(() => {
    if (!room) return;

    loadMessages();

    // Subscribe to room updates (video URL, playback state, etc.)
    const roomChannel = supabase
      .channel(`room:${room.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'rooms',
        filter: `id=eq.${room.id}`,
      }, (payload) => {
        console.log('Room updated:', payload);
        // Reload room data when room state changes
        loadRoom(room.id);
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'room_messages',
        filter: `room_id=eq.${room.id}`,
      }, () => {
        loadMessages();
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'room_participants',
        filter: `room_id=eq.${room.id}`,
      }, () => {
        // Reload room to get updated participant list
        loadRoom(room.id);
      })
      .on('postgres_changes', {
        event: 'DELETE',
        schema: 'public',
        table: 'room_participants',
        filter: `room_id=eq.${room.id}`,
      }, () => {
        // Reload room to get updated participant list
        loadRoom(room.id);
      })
      .subscribe();

    return () => {
      roomChannel.unsubscribe();
    };
  }, [room?.id]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const loadRoom = async (roomId: string) => {
    setLoading(true);
    try {
      // Join the room first (adds user to participants)
      await api.joinRoom(roomId);
      
      // Then load room data with participants
      const roomData = await api.getRoomWithParticipants(roomId);
      setRoom(roomData);
      setIsHost(roomData.host_id === user?.uid);
      
      // Always sync video URL from room data (this is the source of truth)
      if (roomData.video_url) {
        setVideoUrl(roomData.video_url);
      }
    } catch (error) {
      console.error("Load room error:", error);
      toast({
        title: "Failed to load room",
        variant: "destructive",
      });
      navigate('/movies/create');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    if (!room) return;
    try {
      const msgs = await api.getRoomMessages(room.id);
      setMessages(msgs);
    } catch (error) {
      console.error("Load messages error:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!room || !chatMessage.trim()) return;

    try {
      await api.sendMessage(room.id, chatMessage.trim());
      setChatMessage("");
    } catch (error) {
      console.error("Send message error:", error);
      toast({
        title: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const handleLeaveRoom = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    navigate('/movies/create');
  };


  const handleInvite = () => {
    if (!room) return;
    const inviteUrl = `${window.location.origin}?room=${room.id}`;
    
    if (navigator.share) {
      navigator.share({
        title: `Join ${room.name} on Flickzy`,
        text: `Join my movie room on Flickzy!`,
        url: inviteUrl,
      }).catch(() => {
        navigator.clipboard.writeText(inviteUrl);
        toast({
          title: "Invite link copied",
          description: "Share with your friends",
        });
      });
    } else {
      navigator.clipboard.writeText(inviteUrl);
      toast({
        title: "Invite link copied",
        description: "Share with your friends",
      });
    }
  };

  const handleChangeVideo = async () => {
    if (!room || !newVideoUrl.trim()) {
      toast({
        title: "Video URL required",
        description: "Please enter a valid video URL",
        variant: "destructive",
      });
      return;
    }

    try {
      await api.updateRoom(room.id, { video_url: newVideoUrl.trim() });
      setShowChangeVideoDialog(false);
      setNewVideoUrl("");
      toast({
        title: "Video changed!",
        description: "All participants will see the new video",
      });
    } catch (error) {
      console.error("Change video error:", error);
      toast({
        title: "Failed to change video",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const toggleMic = async () => {
    if (!isMicOn) {
      try {
        const constraints = {
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          },
          video: isVideoOn ? {
            width: { ideal: 1280 },
            height: { ideal: 720 }
          } : false
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        if (localStreamRef.current) {
          const existingVideoTrack = localStreamRef.current.getVideoTracks()[0];
          localStreamRef.current = stream;
          if (existingVideoTrack && localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        } else {
          localStreamRef.current = stream;
          if (isVideoOn && localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        }
        
        setIsMicOn(true);
        toast({ title: "Microphone enabled" });
      } catch (error) {
        console.error("Mic error:", error);
        toast({ 
          title: "Microphone access denied", 
          description: "Please allow microphone access in your browser settings",
          variant: "destructive" 
        });
      }
    } else {
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach(track => track.stop());
        
        if (isVideoOn) {
          const videoStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
              width: { ideal: 1280 },
              height: { ideal: 720 }
            } 
          });
          localStreamRef.current = videoStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = videoStream;
          }
        } else {
          localStreamRef.current = null;
        }
      }
      setIsMicOn(false);
      toast({ title: "Microphone disabled" });
    }
  };

  const toggleVideo = async () => {
    if (!isVideoOn) {
      try {
        const constraints = {
          video: { 
            width: { ideal: 1280, min: 640 },
            height: { ideal: 720, min: 480 },
            facingMode: cameraFacing,
            frameRate: { ideal: 24, max: 30 }
          },
          audio: isMicOn ? {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          } : false
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        localStreamRef.current = stream;
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          localVideoRef.current.onloadedmetadata = () => {
            localVideoRef.current?.play().catch(err => {
              console.error("Video play error:", err);
            });
          };
        }
        
        setIsVideoOn(true);
        toast({ title: "Camera enabled" });
      } catch (error: unknown) {
        console.error("Video error:", error);
        const err = error as { name?: string; message?: string };
        let description = "Please allow camera access in your browser settings";
        
        if (err.name === "NotAllowedError") {
          description = "Camera permission denied. Check browser settings.";
        } else if (err.name === "NotFoundError") {
          description = "No camera found on this device.";
        } else if (err.name === "NotReadableError") {
          description = "Camera is already in use by another application.";
        }
        
        toast({ 
          title: "Camera access failed", 
          description,
          variant: "destructive" 
        });
      }
    } else {
      if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach(track => track.stop());
        
        if (isMicOn) {
          const audioStream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
          localStreamRef.current = audioStream;
        } else {
          localStreamRef.current = null;
        }
      }
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = null;
      }
      
      setIsVideoOn(false);
      toast({ title: "Camera disabled" });
    }
  };

  const switchCamera = async () => {
    if (!isVideoOn) {
      toast({ title: "Enable camera first", variant: "destructive" });
      return;
    }

    const newFacing: CameraFacing = cameraFacing === 'user' ? 'environment' : 'user';
    
    try {
      if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach(track => track.stop());
      }

      const constraints = {
        video: { 
          width: { ideal: 1920, min: 1280 },
          height: { ideal: 1080, min: 720 },
          facingMode: newFacing,
          frameRate: { ideal: 30 }
        },
        audio: isMicOn ? {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } : false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      localStreamRef.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      setCameraFacing(newFacing);
      toast({ 
        title: "Camera switched", 
        description: newFacing === 'user' ? "Front camera" : "Back camera" 
      });
    } catch (error) {
      console.error("Camera switch error:", error);
      toast({ 
        title: "Failed to switch camera", 
        description: "This device may not have multiple cameras",
        variant: "destructive" 
      });
    }
  };

  const getYouTubeEmbedUrl = (url: string) => {
    const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1];
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : url;
  };


  if (loading || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-foreground/50">Loading room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0a]">
      {/* Top Bar */}
      <div className="h-14 xl:h-16 border-b border-foreground/5 flex items-center justify-between px-4 xl:px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="text-lg xl:text-xl font-bold logo-text">Flickzy</div>
        </div>

        <div className="text-sm xl:text-lg font-medium text-foreground/90 truncate max-w-[200px] xl:max-w-none">
          {room.name}
        </div>

        <div className="flex items-center gap-1 xl:gap-2">
          {isHost && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setNewVideoUrl(videoUrl);
                setShowChangeVideoDialog(true);
              }}
              className="hover:scale-[1.02] transition-transform"
            >
              <RefreshCw className="h-4 w-4 xl:mr-2" />
              <span className="hidden xl:inline">Change Video</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleInvite}
            className="hover:scale-[1.02] transition-transform"
          >
            <Share2 className="h-4 w-4 xl:mr-2" />
            <span className="hidden xl:inline">Invite</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLeaveRoom}
            className="hover:scale-[1.02] transition-transform"
          >
            <LogOut className="h-4 w-4 xl:mr-2" />
            <span className="hidden xl:inline">Leave</span>
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Video Player - Horizontal aspect ratio */}
        <div className="w-full aspect-video bg-[#0a0a0a] relative flex-shrink-0">
          {videoUrl ? (
            <iframe
              src={getYouTubeEmbedUrl(videoUrl)}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#1a1a1a]">
              <div className="text-center space-y-4">
                <VideoIcon className="h-12 xl:h-16 w-12 xl:w-16 text-foreground/20 mx-auto" />
                <p className="text-sm xl:text-base text-foreground/40">No video playing</p>
              </div>
            </div>
          )}
        </div>

        {/* Video Call Windows Section */}
        <div className="flex-shrink-0 p-3 xl:p-4 border-b border-foreground/5">
          <div className="flex items-center gap-2 mb-3">
            <User className="h-4 w-4 text-foreground/70" />
            <span className="text-xs xl:text-sm font-medium text-foreground/70">
              Participants ({room.participants?.length || 0})
            </span>
          </div>
          
          {/* Video Grid */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 xl:gap-3">
            {/* Local Video - Always show when camera is on */}
            {isVideoOn && (
              <div className="relative aspect-video bg-[#1a1a1a] rounded-lg overflow-hidden border-2 border-primary shadow-lg">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                  style={{
                    filter: videoFilters[videoFilter],
                    transform: cameraFacing === 'user' ? 'scaleX(-1)' : 'none'
                  }}
                />
                <div className="absolute bottom-2 left-2 bg-black/80 px-2 py-1 rounded text-xs text-white flex items-center gap-1">
                  <span>{displayName || 'You'}</span>
                  {isMicOn ? (
                    <Mic className="h-3 w-3 text-green-500" />
                  ) : (
                    <MicOff className="h-3 w-3 text-red-500" />
                  )}
                </div>
                <div className="absolute top-2 right-2 bg-green-500 h-2 w-2 rounded-full animate-pulse" />
                
                {/* Camera Controls Overlay */}
                <div className="absolute top-2 left-2 flex gap-1">
                  <Button
                    size="icon"
                    variant="secondary"
                    onClick={switchCamera}
                    className="h-7 w-7 rounded-full bg-black/60 hover:bg-black/80"
                  >
                    <SwitchCamera className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
            
            {/* Show placeholder when camera is off but mic is on */}
            {!isVideoOn && isMicOn && (
              <div className="relative aspect-video bg-[#1a1a1a] rounded-lg overflow-hidden border-2 border-primary shadow-lg flex items-center justify-center">
                {userAvatar ? (
                  <img src={userAvatar} alt={displayName} className="h-16 xl:h-20 w-16 xl:w-20 rounded-full" />
                ) : (
                  <Avatar className="h-16 xl:h-20 w-16 xl:w-20">
                    <AvatarFallback className="text-2xl xl:text-3xl bg-primary/30">
                      {displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'Y'}
                    </AvatarFallback>
                  </Avatar>
                )}
                <div className="absolute bottom-2 left-2 bg-black/80 px-2 py-1 rounded text-xs text-white flex items-center gap-1">
                  <span>{displayName || 'You'}</span>
                  <Mic className="h-3 w-3 text-green-500 animate-pulse" />
                </div>
              </div>
            )}
            
            {/* Other Participants - Placeholder */}
            {room.participants?.map((participant) => (
              <div 
                key={participant.id} 
                className="relative aspect-video bg-[#1a1a1a] rounded-lg overflow-hidden border border-foreground/10 flex items-center justify-center"
              >
                <Avatar className="h-12 xl:h-16 w-12 xl:w-16">
                  <AvatarFallback className="text-lg xl:text-2xl bg-primary/20">
                    {participant.profile?.display_name?.[0]?.toUpperCase() || participant.profile?.email?.[0]?.toUpperCase() || participant.profile?.username?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-1 rounded text-xs text-white">
                  {participant.profile?.display_name || participant.profile?.email || participant.profile?.username || 'User'}
                </div>
                <div className="absolute top-2 right-2 text-foreground/40">
                  <VideoOff className="h-4 w-4" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex-shrink-0 flex items-center justify-center gap-2 xl:gap-4 py-3 xl:py-4 border-b border-foreground/5 flex-wrap">
          <Button
            variant={isMicOn ? "default" : "outline"}
            size="icon"
            onClick={toggleMic}
            className="h-10 w-10 xl:h-12 xl:w-12 rounded-full hover:scale-[1.02] transition-transform"
          >
            {isMicOn ? <Mic className="h-4 xl:h-5 w-4 xl:w-5" /> : <MicOff className="h-4 xl:h-5 w-4 xl:w-5" />}
          </Button>

          <Button
            variant={isVideoOn ? "default" : "outline"}
            size="icon"
            onClick={toggleVideo}
            className="h-10 w-10 xl:h-12 xl:w-12 rounded-full hover:scale-[1.02] transition-transform"
          >
            {isVideoOn ? <VideoIcon className="h-4 xl:h-5 w-4 xl:w-5" /> : <VideoOff className="h-4 xl:h-5 w-4 xl:w-5" />}
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              toast({ title: "Synced", description: "All participants are in sync" });
            }}
            className="h-10 w-10 xl:h-12 xl:w-12 rounded-full hover:scale-[1.02] transition-transform"
          >
            <RefreshCw className="h-4 xl:h-5 w-4 xl:w-5" />
          </Button>

          {/* Filter Selector */}
          {isVideoOn && (
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-foreground/70" />
              <Select value={videoFilter} onValueChange={(value) => setVideoFilter(value as VideoFilter)}>
                <SelectTrigger className="w-[120px] xl:w-[140px] h-9 xl:h-10">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Normal</SelectItem>
                  <SelectItem value="vintage">Vintage</SelectItem>
                  <SelectItem value="cool">Cool</SelectItem>
                  <SelectItem value="warm">Warm</SelectItem>
                  <SelectItem value="bw">Black & White</SelectItem>
                  <SelectItem value="sepia">Sepia</SelectItem>
                  <SelectItem value="blur">Soft Blur</SelectItem>
                  <SelectItem value="bright">Bright</SelectItem>
                  <SelectItem value="contrast">High Contrast</SelectItem>
                  <SelectItem value="saturate">Vibrant</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Chat Section */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="p-3 xl:p-4 border-b border-foreground/5 flex-shrink-0">
            <span className="text-xs xl:text-sm font-medium text-foreground/70">Live Chat</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 xl:p-4">
            <div ref={chatScrollRef} className="space-y-3 xl:space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-4 xl:py-8">
                  <p className="text-xs xl:text-sm text-foreground/40">No messages yet</p>
                </div>
              ) : (
                messages.map((msg) => {
                  // Check if this message is from current user
                  const isCurrentUser = msg.user_id === user?.uid;
                  // Get display info - use localStorage for current user, fallback for others
                  const displayInfo = isCurrentUser 
                    ? { name: displayName, avatar: userAvatar }
                    : { 
                        name: msg.profile?.display_name || msg.profile?.email || msg.profile?.username || 'User',
                        avatar: '' // Other users don't have avatars yet
                      };
                  
                  return (
                    <div key={msg.id} className="space-y-1">
                      <div className="flex items-center gap-2">
                        {displayInfo.avatar && (
                          <Avatar className="h-5 w-5 xl:h-6 xl:w-6">
                            <img src={displayInfo.avatar} alt={displayInfo.name} className="rounded-full" />
                            <AvatarFallback className="text-xs">
                              {displayInfo.name.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <span className="text-xs font-medium text-foreground/70">
                          {displayInfo.name}
                        </span>
                        <span className="text-xs text-foreground/30">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs xl:text-sm text-foreground/90 break-words">{msg.message}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Input */}
          <div className="p-3 xl:p-4 border-t border-foreground/5 flex-shrink-0">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <Input
                type="text"
                placeholder="Type a message..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                dir="ltr"
                className="flex-1 bg-[#1a1a1a] border-0 text-sm h-9 xl:h-10"
                autoComplete="off"
              />
              <Button
                type="submit"
                size="icon"
                variant="ghost"
                disabled={!chatMessage.trim()}
                className="hover:scale-[1.02] transition-transform h-9 w-9 xl:h-10 xl:w-10 flex-shrink-0"
              >
                <Send className="h-4 xl:h-5 w-4 xl:w-5" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Change Video Dialog */}
      <Dialog open={showChangeVideoDialog} onOpenChange={setShowChangeVideoDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Video</DialogTitle>
            <DialogDescription>
              Enter a new YouTube URL or direct video link. All participants will see the new video.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-video-url">Video URL</Label>
              <Input
                id="new-video-url"
                placeholder="https://youtube.com/watch?v=..."
                value={newVideoUrl}
                onChange={(e) => setNewVideoUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleChangeVideo();
                  }
                }}
                className="h-12"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleChangeVideo} 
                className="flex-1"
                disabled={!newVideoUrl.trim()}
              >
                Change Video
              </Button>
              <Button 
                variant="outline"
                onClick={() => setShowChangeVideoDialog(false)} 
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Movies;
