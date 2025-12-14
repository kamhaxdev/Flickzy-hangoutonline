import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Zap, Heart, Sparkles, Film, Music, Gamepad2, MessageCircle, Linkedin, Instagram, Github, Send } from "lucide-react";

const About: React.FC = () => {
  const values = [
    {
      icon: Users,
      title: "Community First",
      description: "Building connections through shared experiences"
    },
    {
      icon: Zap,
      title: "Innovation",
      description: "Pushing boundaries of social entertainment"
    },
    {
      icon: Heart,
      title: "User Experience",
      description: "Seamless, intuitive, and delightful"
    },
    {
      icon: Sparkles,
      title: "Quality",
      description: "Excellence in every feature"
    }
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 xl:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-20 space-y-4">
          <h1 className="text-5xl xl:text-6xl font-bold neon-glow" style={{ fontFamily: 'Lacquer, cursive' }}>
            About Flickzy
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Where entertainment meets connection
          </p>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Sparkles className="h-6 w-6 text-primary" /> Our Vision
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Reimagining social entertainment by bringing people together through shared experiences. 
                Distance doesn't matter when you're watching, playing, and listening together.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Heart className="h-6 w-6 text-primary" /> Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Creating the ultimate social entertainment platform that combines streaming, gaming, 
                and communication into one seamless experience.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Co-Founders */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center mb-12">
            Meet the Co-Founders
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all overflow-hidden group">
              <div className="flex justify-center pt-8 pb-4">
                <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-primary/20 group-hover:border-primary/40 transition-all">
                  <img 
                    src="https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y5vsjq3aww.jpg"
                    alt="Anushka Agrawal - Co-Founder"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-3xl" style={{ fontFamily: "'Italianno', cursive" }}>
                  Anushka Agrawal
                </CardTitle>
                <p className="text-muted-foreground">Co-Founder & Creative Director</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2 justify-center">
                  <Badge variant="secondary">Frontend</Badge>
                  <Badge variant="secondary">UI/UX</Badge>
                  <Badge variant="secondary">Design</Badge>
                  <Badge variant="secondary">Branding</Badge>
                </div>
                <p className="text-muted-foreground leading-relaxed text-center">
                  The creative force behind Flickzy's stunning visual identity. Crafts beautiful interfaces 
                  and manages our brand presence with precision and passion.
                </p>
                <blockquote className="pt-4 border-t border-border italic text-sm text-primary text-center">
                  "Design is how it works and how it makes you feel."
                </blockquote>
                <div className="flex items-center justify-center gap-4 pt-4">
                  <a 
                    href="https://www.instagram.com/anushkaaaa_agr" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all overflow-hidden group">
              <div className="flex justify-center pt-8 pb-4">
                <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-primary/20 group-hover:border-primary/40 transition-all">
                  <img 
                    src="https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y5wo47wvsw.png"
                    alt="Varun Agrawal - Co-Founder"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-3xl" style={{ fontFamily: "'Italianno', cursive" }}>
                  Varun Agrawal
                </CardTitle>
                <p className="text-muted-foreground">Co-Founder & Technical Architect</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2 justify-center">
                  <Badge variant="secondary">Backend</Badge>
                  <Badge variant="secondary">Database</Badge>
                  <Badge variant="secondary">Architecture</Badge>
                  <Badge variant="secondary">Infrastructure</Badge>
                </div>
                <p className="text-muted-foreground leading-relaxed text-center">
                  The technical backbone of Flickzy. Architects robust infrastructure ensuring 
                  everything runs smoothly and scales effortlessly.
                </p>
                <blockquote className="pt-4 border-t border-border italic text-sm text-primary text-center">
                  "Great code is invisible. It just works, every time."
                </blockquote>
                <div className="flex items-center justify-center gap-4 pt-4">
                  <a 
                    href="https://www.linkedin.com/in/varun-agrawal2006?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-5 h-5" />
                  </a>
                  <a 
                    href="https://www.instagram.com/sky.withinn" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a 
                    href="https://t.me/Quietwithinn" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label="Telegram"
                  >
                    <Send className="w-5 h-5" />
                  </a>
                  <a 
                    href="#" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors opacity-50 cursor-not-allowed"
                    aria-label="GitHub (Coming Soon)"
                    onClick={(e) => e.preventDefault()}
                  >
                    <Github className="w-5 h-5" />
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Values */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card key={index} className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all text-center group">
                <CardContent className="pt-8 pb-6 space-y-3">
                  <div className="flex justify-center group-hover:scale-110 transition-transform">
                    <value.icon className="h-12 w-12 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA */}
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 backdrop-blur-sm">
          <CardContent className="py-12 text-center space-y-6">
            <h2 className="text-3xl font-bold">Join the Community</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Experience movies, music, and games like never before
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Badge variant="outline" className="text-base px-4 py-2 flex items-center gap-2">
                <Film className="h-4 w-4" /> Watch Together
              </Badge>
              <Badge variant="outline" className="text-base px-4 py-2 flex items-center gap-2">
                <Gamepad2 className="h-4 w-4" /> Play Together
              </Badge>
              <Badge variant="outline" className="text-base px-4 py-2 flex items-center gap-2">
                <Music className="h-4 w-4" /> Listen Together
              </Badge>
              <Badge variant="outline" className="text-base px-4 py-2 flex items-center gap-2">
                <MessageCircle className="h-4 w-4" /> Chat Together
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default About;
