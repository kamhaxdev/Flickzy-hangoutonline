import { useState, useEffect } from "react";
import { Search, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useRoom } from "@/contexts/RoomContext";
import RoomManager from "@/components/room/RoomManager";
import ActivitySwitcher from "@/components/room/ActivitySwitcher";
import VideoCallGrid from "@/components/room/VideoCallGrid";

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

const Games = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const { currentRoom, updateActivity } = useRoom();

  useEffect(() => {
    updateActivity("games");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredGames = popularGames.filter(
    (game) =>
      game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const playGame = (game: Game) => {
    const width = 1200;
    const height = 800;
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 2;
    
    window.open(
      game.url,
      `${game.name}_Game`,
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,resizable=yes`
    );
    
    toast({
      title: "Game opened",
      description: `${game.name} opened in new window`,
    });
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 xl:px-8 py-12 space-y-12">
        {/* Hero */}
        <div className="text-center space-y-4">
          <h1 
            className="text-6xl font-bold text-foreground tracking-tight"
            style={{
              textShadow: '0 0 20px rgba(124, 58, 237, 0.15), 0 0 40px rgba(124, 58, 237, 0.1)',
            }}
          >
            GAMES
          </h1>
          <p className="text-lg text-foreground/50 max-w-xl mx-auto">
            Play together with friends
          </p>
        </div>

        {/* Search */}
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-foreground/40" />
            <Input
              placeholder="Search games..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-14 pl-12 text-lg rounded-2xl border-0 bg-[#242424] shadow-inner placeholder:text-foreground/40 focus-visible:ring-1 focus-visible:ring-primary/30"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Main Content Area */}
          <div className="xl:col-span-3">
            {/* Games List */}
            <div className="space-y-3">
              {filteredGames.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-foreground/40">No games found</p>
                </div>
              ) : (
                filteredGames.map((game) => (
                  <div
                    key={game.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-[#242424] hover:bg-muted/30 transition-all cursor-pointer group"
                    onClick={() => playGame(game)}
                  >
                    <img
                      src={game.thumbnail}
                      alt={game.name}
                      className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://via.placeholder.com/56?text=Game";
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {game.name}
                      </h3>
                      <p className="text-sm text-foreground/50 line-clamp-1">
                        {game.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-foreground/40 px-3 py-1 rounded-full bg-foreground/5">
                        {game.category}
                      </span>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          playGame(game);
                        }}
                      >
                        <Play className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Sidebar - Room Info */}
          <div className="xl:col-span-1 space-y-6">
            <RoomManager />
            
            {currentRoom && (
              <>
                <ActivitySwitcher />
                
                <VideoCallGrid />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Games;
