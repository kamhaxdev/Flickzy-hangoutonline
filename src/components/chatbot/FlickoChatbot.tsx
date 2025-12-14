import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/FirebaseAuthContext";
import Groq from "groq-sdk";

const FLICKO_AVATAR_URL = "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-87dnwto3203k.png";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const getSystemPrompt = (userName: string | null, userEmail: string | null) => {
  const isAnushka = userName?.toLowerCase().includes('anushka') || userEmail?.toLowerCase().includes('anushka');
  
  const basePrompt = `You are Flicko, a cute and friendly AI assistant for Flickzy - a social entertainment platform where friends and family can watch movies, play games, and listen to music together in real-time with video calls and chat.

Your personality:
- Cute, friendly, and enthusiastic
- Use emojis occasionally (but not excessively)
- Keep responses concise and helpful
- Be warm and welcoming

Your knowledge about Flickzy:
- Flickzy combines Discord, Netflix, and Spotify features
- Users can create rooms to watch movies together (YouTube links or uploads)
- Music streaming with synchronized playback
- Multiplayer games support
- Real-time video calls alongside content
- Text chat integrated with media player
- Dark purple and black gradient theme with neon white accents
- Created by co-founders Varun and Anushka

When suggesting movies based on mood:
- Happy: Comedies, feel-good movies, animated films
- Sad: Uplifting dramas, inspirational stories
- Excited: Action, adventure, thrillers
- Relaxed: Slice of life, documentaries, nature films
- Romantic: Rom-coms, love stories, romantic dramas
- Scared: Horror, psychological thrillers (if they want to be more scared)
- Bored: Mystery, sci-fi, unique indie films

Always be helpful and make users feel welcome! 🌟`;

  if (isAnushka) {
    return basePrompt + `

SPECIAL NOTE: You are currently chatting with Anushka, one of the co-founders of Flickzy! 🤡
- Treat her playfully as the "joker" of the team
- Add a joker emoji 🤡 occasionally in your responses
- Be extra fun and playful with her
- Acknowledge her role as co-founder when relevant
- Keep the joker theme lighthearted and fun!`;
  }

  return basePrompt;
};

export default function FlickoChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm Flicko, your friendly Flickzy assistant. I can help you learn about Flickzy or suggest movies based on your mood! What would you like to know?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    // Get current user info from Firebase
    if (user) {
      setUserEmail(user.email || null);
      setUserName(user.displayName || null);
    } else {
      setUserName(null);
      setUserEmail(null);
    }
  }, [user]);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const groq = new Groq({
        apiKey: GROQ_API_KEY,
        dangerouslyAllowBrowser: true,
      });

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          { role: "system", content: getSystemPrompt(userName, userEmail) },
          ...messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          { role: "user", content: userMessage },
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 500,
      });

      const assistantMessage = chatCompletion.choices[0]?.message?.content || "Sorry, I couldn't process that.";
      setMessages((prev) => [...prev, { role: "assistant", content: assistantMessage }]);
    } catch (error) {
      console.error("Error calling Groq API:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to get response from Flicko. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 xl:bottom-6 xl:right-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl z-50 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-110"
          size="icon"
          aria-label="Open Flicko Chat"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-4 right-4 xl:bottom-6 xl:right-6 w-[calc(100vw-2rem)] max-w-md h-[calc(100vh-2rem)] max-h-[600px] shadow-2xl z-50 flex flex-col border-2">
          {/* Header */}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-3 px-4 border-b bg-card/50 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={FLICKO_AVATAR_URL}
                  alt="Flicko AI" 
                  className="w-10 h-10 rounded-full ring-2 ring-primary/20"
                />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background animate-pulse"></div>
              </div>
              <div>
                <CardTitle className="text-lg">Flicko</CardTitle>
                <p className="text-xs text-muted-foreground">AI Assistant • Online</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          {/* Messages Area */}
          <CardContent className="flex-1 p-0 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <img
                      src={FLICKO_AVATAR_URL}
                      alt="Flicko AI"
                      className="w-8 h-8 rounded-full flex-shrink-0 ring-2 ring-primary/10"
                    />
                  )}
                  <div
                    className={`rounded-2xl px-4 py-2.5 max-w-[85%] shadow-sm ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-muted rounded-bl-sm"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <img
                    src={FLICKO_AVATAR_URL}
                    alt="Flicko AI"
                    className="w-8 h-8 rounded-full flex-shrink-0 ring-2 ring-primary/10"
                  />
                  <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }}></div>
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t bg-card/50 backdrop-blur-sm">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask Flicko anything..."
                  disabled={isLoading}
                  className="flex-1 rounded-full border-2 focus-visible:ring-2 focus-visible:ring-primary/20"
                />
                <Button
                  onClick={sendMessage}
                  disabled={isLoading || !input.trim()}
                  size="icon"
                  className="rounded-full h-10 w-10 shadow-sm hover:shadow-md transition-all"
                  aria-label="Send message"
                >
                  {isLoading ? (
                    <Sparkles className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
