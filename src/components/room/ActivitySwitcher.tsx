import { FC } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Film, Music, Gamepad2, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRoom } from "@/contexts/RoomContext";
import { useToast } from "@/hooks/use-toast";

const ActivitySwitcher: FC = () => {
  const { currentRoom, updateActivity } = useRoom();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  if (!currentRoom) {
    return null;
  }

  const activities = [
    {
      id: "movies",
      label: "Movies",
      icon: Film,
      path: "/movies",
      color: "text-blue-500",
    },
    {
      id: "music",
      label: "Music",
      icon: Music,
      path: "/music",
      color: "text-purple-500",
    },
    {
      id: "games",
      label: "Games",
      icon: Gamepad2,
      path: "/games",
      color: "text-green-500",
    },
    {
      id: "ott_watch_party",
      label: "OTT",
      icon: Monitor,
      path: "/ott-watch-party",
      color: "text-orange-500",
    },
  ];

  const handleActivitySwitch = (activityId: string, path: string) => {
    updateActivity(activityId as "movies" | "music" | "games" | "ott_watch_party");
    navigate(path);
    toast({
      title: "Activity Switched",
      description: `Now in ${activityId} mode. Video call and chat remain active.`,
    });
  };

  const currentPath = location.pathname;

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="text-sm font-medium text-foreground/70">
            Switch Activity
          </div>
          <div className="grid grid-cols-2 gap-2">
            {activities.map((activity) => {
              const Icon = activity.icon;
              const isActive = currentPath.includes(activity.path);
              
              return (
                <Button
                  key={activity.id}
                  onClick={() => handleActivitySwitch(activity.id, activity.path)}
                  variant={isActive ? "default" : "outline"}
                  className="rounded-full justify-start"
                  size="sm"
                  disabled={isActive}
                >
                  <Icon className={`w-4 h-4 mr-2 ${isActive ? "" : activity.color}`} />
                  {activity.label}
                </Button>
              );
            })}
          </div>
          <div className="text-xs text-muted-foreground text-center pt-2 border-t border-border/50">
            {currentRoom.videoCallActive && "📹 Video call active"}
            {!currentRoom.videoCallActive && "💬 Chat active"}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivitySwitcher;
