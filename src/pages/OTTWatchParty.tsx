import { useState, useEffect, useRef } from "react";
import type { FC } from "react";
import { Plus, Video, VideoOff, Mic, MicOff, Send, Users, Settings, Search, Play, ExternalLink, Copy, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

const OTT_PLATFORMS = [
  { 
    name: "Netflix", 
    url: "https://www.netflix.com",
    logo: "https://miaoda-site-img.s3cdn.medo.dev/images/7cc62aba-31a9-4cbf-aaad-6d2934e2bb0f.jpg",
    color: "bg-black",
    description: "Movies, TV shows & more"
  },
  { 
    name: "Crunchyroll", 
    url: "https://www.crunchyroll.com",
    logo: "https://miaoda-site-img.s3cdn.medo.dev/images/15b755d0-d85b-4174-a115-a51cecde2fbb.jpg",
    color: "bg-[#F47521]",
    description: "Anime streaming"
  },
  { 
    name: "JioCinema", 
    url: "https://www.jiocinema.com",
    logo: "https://miaoda-site-img.s3cdn.medo.dev/images/e2916d53-244d-4996-a4e0-c97530fb8626.jpg",
    color: "bg-white",
    description: "Movies & Live TV"
  },
  { 
    name: "Disney+ Hotstar", 
    url: "https://www.hotstar.com",
    logo: "https://miaoda-site-img.s3cdn.medo.dev/images/c1526096-584f-45f2-82c3-5658d179a36d.jpg",
    color: "bg-[#0F1014]",
    description: "Disney, Marvel & more"
  },
  { 
    name: "Sony Liv", 
    url: "https://www.sonyliv.com",
    logo: "https://miaoda-site-img.s3cdn.medo.dev/images/b2058f1d-e33d-4ae5-bd2b-6d0775d0a054.jpg",
    color: "bg-white",
    description: "Sports & Entertainment"
  },
  { 
    name: "Hulu", 
    url: "https://www.hulu.com",
    logo: "https://miaoda-site-img.s3cdn.medo.dev/images/e0008695-afbf-4945-83fe-427b43297ee7.jpg",
    color: "bg-white",
    description: "Stream TV & movies"
  },
  { 
    name: "Prime Video", 
    url: "https://www.primevideo.com",
    logo: "https://miaoda-site-img.s3cdn.medo.dev/images/63eb229b-a85a-4d58-a768-734884d7638e.jpg",
    color: "bg-[#00A8E1]",
    description: "Amazon originals"
  },
  { 
    name: "YouTube", 
    url: "https://www.youtube.com",
    logo: "https://miaoda-site-img.s3cdn.medo.dev/images/b073c56b-76a9-4186-873c-58a0dc6fd601.jpg",
    color: "bg-white",
    description: "Videos & Live streams"
  },
];

interface Message {
  id: string;
  user: string;
  text: string;
  timestamp: Date;
}

interface Participant {
  id: string;
  name: string;
  isVideoOn: boolean;
  isAudioOn: boolean;
  stream?: MediaStream;
}

interface WatchParty {
  roomCode: string;
  platform: string;
  platformUrl: string;
  host: string;
  participants: Participant[];
  currentContent: string;
  isPlaying: boolean;
  currentTime: number;
}

const OTTWatchParty: FC = () => {
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [watchParty, setWatchParty] = useState<WatchParty | null>(null);
  const [userName, setUserName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [activeTab, setActiveTab] = useState("browse");
  const [contentUrl, setContentUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [ottWindow, setOttWindow] = useState<Window | null>(null);
  const { toast } = useToast();
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);

  // Initialize BroadcastChannel for cross-tab sync
  useEffect(() => {
    if (watchParty) {
      const channel = new BroadcastChannel(`flickzy_party_${watchParty.roomCode}`);
      channelRef.current = channel;

      channel.onmessage = (event) => {
        const data = event.data;

        if (data.type === "message") {
          setMessages((prev) => [...prev, data.message]);
        } else if (data.type === "playback") {
          // Handle playback sync from OTT tab
          setWatchParty((prev) => prev ? {
            ...prev,
            isPlaying: data.isPlaying,
            currentTime: data.currentTime,
          } : null);
        }
      };

      return () => {
        channel.close();
      };
    }
  }, [watchParty]);

  // Load party from localStorage
  useEffect(() => {
    const savedParty = localStorage.getItem("flickzy_watch_party");
    if (savedParty) {
      try {
        const parsedParty = JSON.parse(savedParty);
        setWatchParty(parsedParty);
        setSelectedPlatform(parsedParty.platform);
      } catch (error) {
        console.error("Failed to load party:", error);
      }
    }
  }, []);

  // Save party to localStorage
  useEffect(() => {
    if (watchParty) {
      localStorage.setItem("flickzy_watch_party", JSON.stringify(watchParty));
    }
  }, [watchParty]);

  const generateRoomCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handlePlatformSelect = (platform: typeof OTT_PLATFORMS[0]) => {
    if (!userName.trim()) {
      toast({
        title: "Enter Your Name",
        description: "Please enter your name to continue",
        variant: "destructive",
      });
      return;
    }

    const newRoomCode = generateRoomCode();
    const newParty: WatchParty = {
      roomCode: newRoomCode,
      platform: platform.name,
      platformUrl: platform.url,
      host: userName,
      participants: [{
        id: Date.now().toString(),
        name: userName,
        isVideoOn: false,
        isAudioOn: true,
      }],
      currentContent: "",
      isPlaying: false,
      currentTime: 0,
    };

    setWatchParty(newParty);
    setSelectedPlatform(platform.name);

    // Open OTT platform in new window
    const width = 1200;
    const height = 800;
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 2;
    
    const newWindow = window.open(
      platform.url,
      `${platform.name}_Window`,
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no`
    );
    
    setOttWindow(newWindow);

    toast({
      title: "🎉 Party Created!",
      description: `Room Code: ${newRoomCode}. ${platform.name} opened in new window.`,
    });
  };

  const joinParty = () => {
    if (!userName.trim() || !roomCode.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter your name and room code",
        variant: "destructive",
      });
      return;
    }

    // In production, fetch party data from server
    const joinedParty: WatchParty = {
      roomCode: roomCode,
      platform: "Netflix",
      platformUrl: "https://www.netflix.com",
      host: "Host",
      participants: [
        {
          id: "host",
          name: "Host",
          isVideoOn: false,
          isAudioOn: true,
        },
        {
          id: Date.now().toString(),
          name: userName,
          isVideoOn: false,
          isAudioOn: true,
        }
      ],
      currentContent: "",
      isPlaying: false,
      currentTime: 0,
    };

    setWatchParty(joinedParty);
    setSelectedPlatform(joinedParty.platform);

    toast({
      title: "✅ Joined Party!",
      description: `Welcome to the watch party`,
    });
  };

  const leaveParty = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }
    if (ottWindow && !ottWindow.closed) {
      ottWindow.close();
    }
    localStorage.removeItem("flickzy_watch_party");
    setWatchParty(null);
    setSelectedPlatform(null);
    setIsVideoEnabled(false);
    setIsAudioEnabled(true);
    setMessages([]);
    toast({
      title: "Left Party",
      description: "You have left the watch party",
    });
  };

  const copyRoomCode = () => {
    if (watchParty) {
      navigator.clipboard.writeText(watchParty.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Room code copied to clipboard",
      });
    }
  };

  const copySyncScript = () => {
    if (!watchParty) return;

    const script = `
// Flickzy Sync Script - Paste this in the OTT platform's browser console
(function() {
  const roomCode = '${watchParty.roomCode}';
  const channel = new BroadcastChannel('flickzy_party_' + roomCode);
  const video = document.querySelector('video');
  
  if (!video) {
    alert('No video found! Please start playing content first.');
    return;
  }
  
  console.log('✅ Flickzy connected to room: ' + roomCode);
  
  // Send playback updates
  const sendUpdate = () => {
    channel.postMessage({
      type: 'playback',
      isPlaying: !video.paused,
      currentTime: video.currentTime,
      timestamp: Date.now()
    });
  };
  
  video.addEventListener('play', sendUpdate);
  video.addEventListener('pause', sendUpdate);
  video.addEventListener('seeked', sendUpdate);
  setInterval(sendUpdate, 2000);
  
  // Visual indicator
  const indicator = document.createElement('div');
  indicator.textContent = '🎬 Flickzy Synced';
  indicator.style.cssText = 'position:fixed;top:20px;right:20px;background:#8b5cf6;color:white;padding:12px 24px;border-radius:25px;z-index:999999;font-family:sans-serif;font-weight:bold;box-shadow:0 4px 12px rgba(0,0,0,0.3);';
  document.body.appendChild(indicator);
  
  alert('✅ Flickzy sync activated! Your playback is now synced.');
})();
`.trim();

    navigator.clipboard.writeText(script);
    toast({
      title: "Script Copied!",
      description: "Paste this in the OTT platform's browser console (F12)",
    });
  };

  const toggleVideo = async () => {
    if (!isVideoEnabled) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: isAudioEnabled,
        });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setIsVideoEnabled(true);
        toast({
          title: "Camera On",
          description: "Your video is now visible to others",
        });
      } catch (error) {
        console.error("Error accessing camera:", error);
        toast({
          title: "Camera Access Denied",
          description: "Please allow camera access in browser settings",
          variant: "destructive",
        });
      }
    } else {
      if (localStream) {
        localStream.getVideoTracks().forEach((track) => track.stop());
        setLocalStream(null);
      }
      setIsVideoEnabled(false);
      toast({
        title: "Camera Off",
        description: "Your video is now hidden",
      });
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !isAudioEnabled;
      });
    }
    setIsAudioEnabled(!isAudioEnabled);
    toast({
      title: isAudioEnabled ? "Muted" : "Unmuted",
      description: isAudioEnabled ? "Your mic is now off" : "Your mic is now on",
    });
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !watchParty) return;

    const message: Message = {
      id: Date.now().toString(),
      user: userName || watchParty.participants[0].name,
      text: newMessage,
      timestamp: new Date(),
    };

    setMessages([...messages, message]);
    channelRef.current?.postMessage({ type: "message", message });
    setNewMessage("");
  };

  const sendReaction = (emoji: string) => {
    if (!watchParty) return;
    
    const message: Message = {
      id: Date.now().toString(),
      user: userName || watchParty.participants[0].name,
      text: emoji,
      timestamp: new Date(),
    };

    setMessages([...messages, message]);
    channelRef.current?.postMessage({ type: "message", message });
  };

  const openOttPlatform = () => {
    if (watchParty && watchParty.platformUrl) {
      window.open(watchParty.platformUrl, '_blank');
      toast({
        title: "Platform Opened",
        description: `${watchParty.platform} opened in new tab`,
      });
    }
  };

  // Landing Page - Platform Selection
  if (!watchParty) {
    return (
      <div className="min-h-screen p-6 xl:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-bold neon-glow" style={{ fontFamily: 'Lacquer, cursive' }}>
              Watch Party
            </h1>
            <p className="text-xl text-muted-foreground">
              Watch together with friends across all streaming platforms
            </p>
          </div>

          {/* User Name Input */}
          <Card className="max-w-md mx-auto bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Enter Your Name</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="text-lg"
              />
              
              {/* Join Party Option */}
              <div className="pt-4 border-t border-border/50">
                <p className="text-sm text-muted-foreground mb-2">Or join existing party:</p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter room code"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    maxLength={6}
                  />
                  <Button onClick={joinParty}>Join</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Platform Selection */}
          <div>
            <h2 className="text-2xl font-bold text-center mb-6">Select Streaming Platform</h2>
            <div className="max-w-2xl mx-auto space-y-3">
              {OTT_PLATFORMS.map((platform) => (
                <Card
                  key={platform.name}
                  className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all cursor-pointer group"
                  onClick={() => handlePlatformSelect(platform)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className={`${platform.color} rounded-lg p-3 w-16 h-16 flex items-center justify-center flex-shrink-0`}>
                        <img 
                          src={platform.logo} 
                          alt={platform.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{platform.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {platform.description}
                        </p>
                      </div>
                      <div className="bg-primary/10 group-hover:bg-primary rounded-full p-3 transition-colors">
                        <Plus className="w-5 h-5 text-primary group-hover:text-primary-foreground transition-colors" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Info */}
          <Alert className="max-w-3xl mx-auto bg-primary/10 border-primary/30">
            <AlertDescription>
              <strong>How it works:</strong> Select a platform → Login with your account → Browse and select content → 
              Invite friends with room code → Watch together with video calls and chat!
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Watch Party Interface - Three Column Layout
  return (
    <div className="min-h-screen p-4 xl:p-6">
      <div className="max-w-[1800px] mx-auto space-y-4">
        {/* Header */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-3">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl">
                  {watchParty.platform} Watch Party
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Room Code: <span className="font-mono font-bold">{watchParty.roomCode}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary">
                  <Users className="w-3 h-3 mr-1" />
                  {watchParty.participants.length}
                </Badge>
                <Button variant="outline" size="sm" onClick={copyRoomCode}>
                  {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                  Copy Code
                </Button>
                <Button variant="outline" size="sm" onClick={openOttPlatform}>
                  <ExternalLink className="w-4 h-4 mr-1" />
                  Open {watchParty.platform}
                </Button>
                <Button variant="destructive" size="sm" onClick={leaveParty}>
                  <X className="w-4 h-4 mr-1" />
                  Leave Room
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Three Column Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Left Column - Profile & Settings */}
          <div className="xl:col-span-3 space-y-4">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* User Info */}
                <div className="text-center space-y-2">
                  <div className="w-20 h-20 mx-auto bg-primary/20 rounded-full flex items-center justify-center">
                    <span className="text-3xl">👤</span>
                  </div>
                  <p className="font-semibold">{userName || watchParty.host}</p>
                  <Badge variant="outline">Host</Badge>
                </div>

                {/* Participants */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Participants</p>
                  {watchParty.participants.map((participant) => (
                    <div key={participant.id} className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                      <span className="text-lg">👤</span>
                      <span className="text-sm flex-1">{participant.name}</span>
                      {participant.isVideoOn && <Video className="w-3 h-3 text-primary" />}
                      {participant.isAudioOn && <Mic className="w-3 h-3 text-primary" />}
                    </div>
                  ))}
                </div>

                {/* Platform Info */}
                <div className="pt-4 border-t border-border/50">
                  <p className="text-sm font-medium mb-2">Connected Platform</p>
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className={`${OTT_PLATFORMS.find(p => p.name === watchParty.platform)?.color} rounded-lg p-2 w-12 h-12 flex items-center justify-center flex-shrink-0`}>
                      <img 
                        src={OTT_PLATFORMS.find(p => p.name === watchParty.platform)?.logo} 
                        alt={watchParty.platform}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="font-semibold">{watchParty.platform}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Middle Column - Browse & Content */}
          <div className="xl:col-span-6 space-y-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="browse">
                  <Search className="w-4 h-4 mr-2" />
                  Browse
                </TabsTrigger>
                <TabsTrigger value="sync">
                  <Play className="w-4 h-4 mr-2" />
                  Sync Setup
                </TabsTrigger>
              </TabsList>

              <TabsContent value="browse" className="space-y-4">
                <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Browse Content</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Alert className="bg-primary/10 border-primary/30">
                      <AlertDescription className="text-sm">
                        <strong>Step 1:</strong> Open {watchParty.platform} in the new window<br />
                        <strong>Step 2:</strong> Login with your account<br />
                        <strong>Step 3:</strong> Browse and select content to watch<br />
                        <strong>Step 4:</strong> Start playing the content<br />
                        <strong>Step 5:</strong> Use the Sync Setup tab to connect
                      </AlertDescription>
                    </Alert>

                    <Button onClick={openOttPlatform} className="w-full" size="lg">
                      <ExternalLink className="w-5 h-5 mr-2" />
                      Open {watchParty.platform}
                    </Button>

                    {/* Content URL Input */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Share Content URL (Optional)</label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Paste content URL to share with party"
                          value={contentUrl}
                          onChange={(e) => setContentUrl(e.target.value)}
                        />
                        <Button variant="outline">Share</Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Share the URL of what you're watching so others can find it easily
                      </p>
                    </div>

                    {/* Playback Status */}
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium mb-2">Playback Status</p>
                      <div className="flex items-center justify-between">
                        <Badge variant={watchParty.isPlaying ? "default" : "secondary"}>
                          {watchParty.isPlaying ? "▶️ Playing" : "⏸️ Paused"}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {Math.floor(watchParty.currentTime / 60)}:{String(Math.floor(watchParty.currentTime % 60)).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="sync" className="space-y-4">
                <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Sync Setup</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Alert className="bg-primary/10 border-primary/30">
                      <AlertDescription className="text-sm">
                        <strong>Quick Setup:</strong><br />
                        1. Start playing content on {watchParty.platform}<br />
                        2. Press <kbd className="px-2 py-1 bg-muted rounded">F12</kbd> to open browser console<br />
                        3. Click "Copy Sync Script" below<br />
                        4. Paste in console and press Enter<br />
                        5. Your playback will sync automatically!
                      </AlertDescription>
                    </Alert>

                    <Button onClick={copySyncScript} className="w-full" size="lg">
                      <Copy className="w-5 h-5 mr-2" />
                      Copy Sync Script
                    </Button>

                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-xs font-mono text-muted-foreground">
                        The sync script will detect the video player on {watchParty.platform} and 
                        automatically sync playback events (play, pause, seek) with all party members.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Party (Video Calls & Chat) */}
          <div className="xl:col-span-3 space-y-4">
            {/* Video Calls */}
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Video Call</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Video Grid */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Local Video */}
                  <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                    {isVideoEnabled ? (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <VideoOff className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute bottom-1 left-1 bg-black/70 px-2 py-0.5 rounded text-xs">
                      You
                    </div>
                  </div>

                  {/* Remote Videos */}
                  {watchParty.participants.slice(1, 4).map((participant) => (
                    <div key={participant.id} className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                      <div className="w-full h-full flex items-center justify-center">
                        <VideoOff className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <div className="absolute bottom-1 left-1 bg-black/70 px-2 py-0.5 rounded text-xs">
                        {participant.name}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Video Controls */}
                <div className="flex gap-2">
                  <Button
                    onClick={toggleVideo}
                    variant={isVideoEnabled ? "default" : "outline"}
                    className="flex-1"
                    size="sm"
                  >
                    {isVideoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  </Button>
                  <Button
                    onClick={toggleAudio}
                    variant={isAudioEnabled ? "default" : "outline"}
                    className="flex-1"
                    size="sm"
                  >
                    {isAudioEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Chat */}
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Chat</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Messages */}
                <div className="space-y-2 overflow-y-auto max-h-64 min-h-[200px]">
                  {messages.length === 0 ? (
                    <div className="text-center text-muted-foreground text-sm py-8">
                      No messages yet
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div key={message.id} className="p-2 bg-muted/50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold">{message.user}</span>
                          <span className="text-xs text-muted-foreground">
                            {message.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm">{message.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Emoji Reactions */}
                <div className="flex gap-1 justify-center flex-wrap">
                  {["😂", "❤️", "👍", "🔥", "😮", "👏"].map((emoji) => (
                    <Button
                      key={emoji}
                      variant="ghost"
                      size="sm"
                      onClick={() => sendReaction(emoji)}
                      className="text-lg hover:scale-125 transition-transform"
                    >
                      {emoji}
                    </Button>
                  ))}
                </div>

                {/* Message Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                    className="text-sm"
                  />
                  <Button onClick={sendMessage} size="icon">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTTWatchParty;
