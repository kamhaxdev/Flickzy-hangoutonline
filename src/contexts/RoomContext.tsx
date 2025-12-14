import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { ReactNode, FC } from "react";

interface Participant {
  id: string;
  name: string;
  avatar?: string;
}

interface Room {
  id: string;
  name: string;
  createdBy: string;
  participants: Participant[];
  participant_count: number;
  videoCallActive: boolean;
  currentActivity: "movies" | "music" | "games" | "ott_watch_party" | null;
  activityData?: Record<string, unknown>;
}

interface RoomContextType {
  currentRoom: Room | null;
  createRoom: (roomName: string, userName: string) => void;
  joinRoom: (roomId: string, userName: string) => void;
  leaveRoom: () => void;
  toggleVideoCall: () => void;
  updateActivity: (activity: "movies" | "music" | "games" | "ott_watch_party" | Record<string, unknown>) => void;
}

const RoomContext = createContext<RoomContextType | undefined>(undefined);

export const RoomProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);

  // Load room from localStorage on mount
  useEffect(() => {
    const savedRoom = localStorage.getItem("flickzy_room");
    if (savedRoom) {
      try {
        setCurrentRoom(JSON.parse(savedRoom));
      } catch (error) {
        console.error("Failed to load room from localStorage:", error);
      }
    }
  }, []);

  // Save room to localStorage whenever it changes
  useEffect(() => {
    if (currentRoom) {
      localStorage.setItem("flickzy_room", JSON.stringify(currentRoom));
    } else {
      localStorage.removeItem("flickzy_room");
    }
  }, [currentRoom]);

  const createRoom = useCallback((roomName: string, userName: string) => {
    // Generate short room code (6 characters)
    const shortCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const newRoom: Room = {
      id: shortCode,
      name: roomName,
      createdBy: userName,
      participants: [
        {
          id: `user_${Date.now()}`,
          name: userName,
        },
      ],
      participant_count: 1,
      videoCallActive: false,
      currentActivity: null,
    };
    setCurrentRoom(newRoom);
  }, []);

  const joinRoom = useCallback((roomId: string, userName: string) => {
    // In a real app, this would fetch room data from a server
    // For now, we'll simulate joining
    const newParticipant: Participant = {
      id: `user_${Date.now()}`,
      name: userName,
    };

    setCurrentRoom((prevRoom) => {
      if (prevRoom && prevRoom.id === roomId) {
        const updatedParticipants = [...prevRoom.participants, newParticipant];
        return {
          ...prevRoom,
          participants: updatedParticipants,
          participant_count: updatedParticipants.length,
        };
      }
      return prevRoom;
    });
  }, []);

  const leaveRoom = useCallback(() => {
    setCurrentRoom(null);
  }, []);

  const toggleVideoCall = useCallback(() => {
    setCurrentRoom((prevRoom) => {
      if (prevRoom) {
        return {
          ...prevRoom,
          videoCallActive: !prevRoom.videoCallActive,
        };
      }
      return prevRoom;
    });
  }, []);

  const updateActivity = useCallback((activity: "movies" | "music" | "games" | "ott_watch_party" | Record<string, unknown>) => {
    setCurrentRoom((prevRoom) => {
      if (prevRoom) {
        if (typeof activity === "string") {
          return {
            ...prevRoom,
            currentActivity: activity,
          };
        } else {
          // Handle activity data updates
          return {
            ...prevRoom,
            activityData: { ...prevRoom.activityData, ...activity },
          };
        }
      }
      return prevRoom;
    });
  }, []);

  return (
    <RoomContext.Provider
      value={{
        currentRoom,
        createRoom,
        joinRoom,
        leaveRoom,
        toggleVideoCall,
        updateActivity,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
};

export const useRoom = () => {
  const context = useContext(RoomContext);
  if (context === undefined) {
    throw new Error("useRoom must be used within a RoomProvider");
  }
  return context;
};
