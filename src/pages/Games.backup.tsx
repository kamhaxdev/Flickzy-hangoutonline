import React, { useState, useEffect, useCallback } from "react";
import { Gamepad2, Search, Play, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRoom } from "@/contexts/RoomContext";
import RoomManager from "@/components/room/RoomManager";

const GAMES_CAT_IMAGE = "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9liv4x6o0.jpg";

interface Game {
  id: string;
  name: string;
  url: string;
  description: string;
  category: string;
  thumbnail: string;
}

const popularGames: Game[] = [
  {
    id: "1",
    name: "2048",
    url: "https://play2048.co/",
    description: "Combine numbers to reach 2048",
    category: "Puzzle",
    thumbnail: "https://play2048.co/meta/apple-touch-icon.png"
  },
  {
    id: "2",
    name: "Tetris",
    url: "https://tetris.com/play-tetris",
    description: "Classic block puzzle game",
    category: "Puzzle",
    thumbnail: "https://tetris.com/favicon.ico"
  },
  {
    id: "3",
    name: "Agar.io",
    url: "https://agar.io/",
    description: "Multiplayer cell eating game",
    category: "Multiplayer",
    thumbnail: "https://agar.io/favicon.ico"
  },
  {
    id: "4",
    name: "Slither.io",
    url: "https://slither.io/",
    description: "Multiplayer snake game",
    category: "Multiplayer",
    thumbnail: "https://slither.io/favicon.ico"
  },
  {
    id: "5",
    name: "Skribbl.io",
    url: "https://skribbl.io/",
    description: "Multiplayer drawing game",
    category: "Multiplayer",
    thumbnail: "https://skribbl.io/favicon.ico"
  },
  {
    id: "6",
    name: "Chess",
    url: "https://www.chess.com/play/computer",
    description: "Play chess online",
    category: "Strategy",
    thumbnail: "https://www.chess.com/favicon.ico"
  },
];

const Games: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentGame, setCurrentGame] = useState<Game | null>(null);
  const { toast } = useToast();
  const { currentRoom, updateActivity } = useRoom();

  useEffect(() => {
    updateActivity("games");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  const filteredGames = popularGames.filter(
    (game) =>
      game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(popularGames.map((game) => game.category)));

  const playGame = (game: Game) => {
    // Open game in new window instead of iframe to avoid X-Frame-Options issues
    const width = 1200;
    const height = 800;
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 2;
    
    window.open(
      game.url,
      `${game.name}_Game`,
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,resizable=yes`
    );
    
    setCurrentGame(game);
    toast({
      title: "Game Opened",
      description: `${game.name} opened in new window`,
    });
  };

  return (
    <div className="min-h-screen gradient-bg-dark p-6 xl:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-4">
            <img 
              src={GAMES_CAT_IMAGE} 
              alt="Games" 
              className="w-24 h-24 rounded-2xl object-cover border-2 border-primary/30"
            />
          </div>
          <h1 className="text-5xl font-bold neon-glow" style={{ fontFamily: 'Lacquer, cursive' }}>Multiplayer Games</h1>
          <p className="text-xl text-muted-foreground">
            Play games together with friends
          </p>
        </div>

        <Card className="card-glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <img 
                src={GAMES_CAT_IMAGE} 
                alt="Games" 
                className="w-8 h-8 rounded-lg object-cover"
              />
              Search Games
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Search for games..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-full"
            />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            {currentGame && (
              <Card className="card-glow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Play className="w-5 h-5 text-primary" />
                    Now Playing: {currentGame.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-6 bg-muted/50 rounded-lg">
                      <img
                        src={currentGame.thumbnail}
                        alt={currentGame.name}
                        className="w-24 h-24 rounded-lg object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://via.placeholder.com/96?text=Game";
                        }}
                      />
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold mb-2">{currentGame.name}</h3>
                        <p className="text-muted-foreground mb-2">{currentGame.description}</p>
                        <span className="inline-block px-3 py-1 bg-primary/20 text-primary rounded-full text-sm">
                          {currentGame.category}
                        </span>
                      </div>
                    </div>
                    
                    <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
                      <p className="text-sm text-center">
                        <strong>Game opened in new window.</strong> If you don't see it, please check your popup blocker settings.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        onClick={() => playGame(currentGame)}
                        className="flex-1"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Reopen Game
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => setCurrentGame(null)}
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="card-glow">
              <CardHeader>
                <CardTitle>Available Games</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="all">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All</TabsTrigger>
                    {categories.slice(0, 3).map((category) => (
                      <TabsTrigger key={category} value={category}>
                        {category}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <TabsContent value="all" className="mt-4">
                    <ScrollArea className="h-[500px]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredGames.map((game) => (
                          <Card
                            key={game.id}
                            className="cursor-pointer hover:border-primary transition-all group"
                            onClick={() => playGame(game)}
                          >
                            <CardContent className="p-4">
                              <div className="flex gap-3">
                                <div className="relative flex-shrink-0">
                                  <img
                                    src={game.thumbnail}
                                    alt={game.name}
                                    className="w-16 h-16 rounded object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = "https://via.placeholder.com/64?text=Game";
                                    }}
                                  />
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded">
                                    <Play className="w-6 h-6 text-white" />
                                  </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-semibold group-hover:text-primary transition-colors">
                                    {game.name}
                                  </h4>
                                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                    {game.description}
                                  </p>
                                  <span className="text-xs text-primary mt-1 inline-block">
                                    {game.category}
                                  </span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  {categories.map((category) => (
                    <TabsContent key={category} value={category} className="mt-4">
                      <ScrollArea className="h-[500px]">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {filteredGames
                            .filter((game) => game.category === category)
                            .map((game) => (
                              <Card
                                key={game.id}
                                className="cursor-pointer hover:border-primary transition-all group"
                                onClick={() => playGame(game)}
                              >
                                <CardContent className="p-4">
                                  <div className="flex gap-3">
                                    <div className="relative flex-shrink-0">
                                      <img
                                        src={game.thumbnail}
                                        alt={game.name}
                                        className="w-16 h-16 rounded object-cover"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = "https://via.placeholder.com/64?text=Game";
                                        }}
                                      />
                                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded">
                                        <Play className="w-6 h-6 text-white" />
                                      </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-semibold group-hover:text-primary transition-colors">
                                        {game.name}
                                      </h4>
                                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                        {game.description}
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-1 space-y-6">
            <RoomManager />

            {currentRoom?.videoCallActive && (
              <Card className="bg-card/50 backdrop-blur-sm border-border/50 sticky top-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Video className="w-5 h-5" />
                    Video Call
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Video className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Video call active
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {currentRoom.participants.length} participant(s)
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Games;
