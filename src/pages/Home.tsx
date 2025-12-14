import React from "react";
import { Link } from "react-router-dom";
import { Film, Music, Gamepad2, Video, Monitor, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmailVerificationBanner from "@/components/auth/EmailVerificationBanner";

interface Feature {
  image?: string;
  title: string;
  description: string;
  link: string;
  size: 'large' | 'medium' | 'small';
  label?: string;
}

const Home: React.FC = () => {
  const features: Feature[] = [
    {
      image: "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-87dsndw9lt6o.jpg",
      title: "Movies",
      description: "Start a movie room",
      link: "/movies/create",
      size: 'large',
      label: 'Most used'
    },
    {
      image: "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-87dy22a1ocu8.jpg",
      title: "OTT Watch Party",
      description: "Watch together",
      link: "/ott-watch-party",
      size: 'medium',
      label: 'Watch together'
    },
    {
      image: "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9liv4y29s.jpg",
      title: "Video Calls",
      description: "Invite someone",
      link: "/movies",
      size: 'medium'
    },
    {
      image: "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9lyndubr4.jpg",
      title: "Music",
      description: "Listen together",
      link: "/music",
      size: 'small'
    },
    {
      image: "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9liv4x6o0.jpg",
      title: "Games",
      description: "Play together",
      link: "/games",
      size: 'small'
    }
  ];

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {/* Email Verification Banner */}
      <div className="max-w-7xl mx-auto px-6 xl:px-8 pt-6 relative z-20">
        <EmailVerificationBanner />
      </div>

      {/* Hero Section - Netflix Style */}
      <section className="relative overflow-hidden min-h-[85vh] xl:min-h-[90vh] flex items-center">
        {/* Background Movie Poster Collage */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251214/file-885hnh83gkqo.png"
            alt="Movie Collection"
            className="w-full h-full object-cover"
          />
          {/* Multi-layer gradient overlay for perfect blend */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#1a1a1a] via-[#1a1a1a]/95 to-[#1a1a1a]/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-[#1a1a1a]/90 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a1a]/60 via-transparent to-[#1a1a1a]" />
          {/* Subtle purple tint overlay */}
          <div className="absolute inset-0 bg-primary/5" />
        </div>
        
        <div className="max-w-7xl mx-auto px-6 xl:px-8 relative z-10 py-24 xl:py-32">
          <div className="max-w-3xl space-y-8 xl:space-y-10">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30 backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Social Entertainment Platform</span>
            </div>
            
            {/* Main Heading */}
            <h1 className="text-6xl xl:text-8xl font-bold tracking-tight leading-tight">
              <span className="logo-text block">
                Flickzy
              </span>
            </h1>
            
            {/* Subheading */}
            <p className="text-xl xl:text-2xl text-foreground/90 leading-relaxed max-w-2xl">
              Watch movies, play games, and listen to music together with friends and family in real-time. Your ultimate social entertainment experience.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/movies/create">
                <Button size="lg" className="text-lg px-10 py-7 rounded-lg shadow-2xl hover:shadow-primary/20 transition-all hover:scale-[1.02] bg-primary hover:bg-primary/90">
                  <Film className="mr-2 h-5 w-5" />
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/about">
                <Button size="lg" variant="outline" className="text-lg px-10 py-7 rounded-lg bg-foreground/10 backdrop-blur-sm border-foreground/30 text-foreground hover:bg-foreground/20 hover:border-foreground/50">
                  Learn More
                </Button>
              </Link>
            </div>

            {/* Feature Pills */}
            <div className="flex flex-wrap gap-3 pt-6">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/40 backdrop-blur-sm border border-foreground/10">
                <Video className="h-4 w-4 text-primary" />
                <span className="text-sm text-foreground/80">HD Video Calls</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/40 backdrop-blur-sm border border-foreground/10">
                <Monitor className="h-4 w-4 text-primary" />
                <span className="text-sm text-foreground/80">Synchronized Playback</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/40 backdrop-blur-sm border border-foreground/10">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm text-foreground/80">Real-time Chat</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade to content */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#1a1a1a] to-transparent z-10" />
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 xl:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl xl:text-5xl font-bold text-foreground">
              Everything in One Place
            </h2>
            <p className="text-lg text-foreground/70 max-w-xl mx-auto">
              All your favorite entertainment features
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {features.map((feature, index) => {
              const colSpan = feature.size === 'large' ? 'xl:col-span-6' : feature.size === 'medium' ? 'xl:col-span-4' : 'xl:col-span-3';
              const height = feature.size === 'large' ? 'h-[400px]' : feature.size === 'medium' ? 'h-[320px]' : 'h-[280px]';
              
              return (
                <Link key={index} to={feature.link} className={colSpan}>
                  <Card className={`${height} relative overflow-hidden border-0 bg-[#242424] hover:bg-[#2a2a2a] transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-pointer group`}>
                    <div className="absolute inset-0">
                      {feature.image && (
                        <img 
                          src={feature.image} 
                          alt={feature.title}
                          className="w-full h-full object-cover opacity-60 group-hover:opacity-70 transition-opacity duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-[#1a1a1a]/60 to-transparent" />
                    </div>
                    
                    <CardContent className="relative h-full flex flex-col justify-end p-8">
                      {feature.label && (
                        <div className="absolute top-6 left-6">
                          <span className="text-xs font-medium px-3 py-1 rounded-full bg-primary/20 text-primary border border-primary/30">
                            {feature.label}
                          </span>
                        </div>
                      )}
                      <div className="space-y-2">
                        <h3 className="text-2xl xl:text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                          {feature.title}
                        </h3>
                        <p className="text-foreground/70">
                          {feature.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 xl:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-[#242424] border-0 shadow-2xl">
            <CardContent className="p-12 xl:p-16 text-center space-y-6">
              <h2 className="text-3xl xl:text-4xl font-bold text-foreground">
                Ready to Start?
              </h2>
              <p className="text-lg text-foreground/70 max-w-xl mx-auto">
                Join the future of social entertainment
              </p>
              <Link to="/movies">
                <Button size="lg" className="text-lg px-10 py-7 rounded-lg shadow-lg hover:shadow-xl transition-all hover:scale-[1.02]">
                  Launch Flickzy
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Home;
