import React from "react";
import { Linkedin, Instagram, Mail, Github } from "lucide-react";
import { Link } from "react-router-dom";

const MOVIE_CAT_IMAGE = "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-87dsndw9lt6o.jpg";
const MUSIC_CAT_IMAGE = "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9lyndubr4.jpg";
const GAMES_CAT_IMAGE = "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9liv4x6o0.jpg";
const VIDEO_CAT_IMAGE = "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9liv4y29s.jpg";
const CHAT_CAT_IMAGE = "https://miaoda-conversation-file.s3cdn.medo.dev/user-862w0bvndbsw/conv-862waupnhl34/20251213/file-86y9liv4y8lc.jpg";

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/50 bg-background/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto py-12 px-6 xl:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-8 mb-8">
          {/* Brand Section */}
          <div className="xl:col-span-2">
            <h3 className="text-2xl font-bold neon-glow mb-2" style={{ fontFamily: 'Lacquer, cursive' }}>
              Flickzy
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Social entertainment platform for watching, playing, and listening together in real-time.
            </p>
            <div className="flex items-center gap-4 mb-4">
              <a 
                href="https://www.instagram.com/flickzy.io" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="https://www.linkedin.com/in/flickzy-media-401a833a0" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors opacity-50 cursor-not-allowed"
                aria-label="X / Twitter (Coming Soon)"
                onClick={(e) => e.preventDefault()}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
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
          </div>

          {/* Company Section */}
          <div>
            <h3 className="text-sm font-semibold mb-3 text-foreground">
              Company
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/stats" className="hover:text-primary transition-colors">
                  Stats
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors opacity-50 cursor-not-allowed" onClick={(e) => e.preventDefault()}>
                  Updates
                </a>
              </li>
              <li>
                <a href="mailto:flickzy.team@gmail.com" className="hover:text-primary transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Features Section */}
          <div>
            <h3 className="text-sm font-semibold mb-3 text-foreground">
              Features
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <img src={MOVIE_CAT_IMAGE} alt="Movies" className="w-4 h-4 rounded object-cover" />
                <span>Movie Streaming</span>
              </li>
              <li className="flex items-center gap-2">
                <img src={MUSIC_CAT_IMAGE} alt="Music" className="w-4 h-4 rounded object-cover" />
                <span>Music Player</span>
              </li>
              <li className="flex items-center gap-2">
                <img src={GAMES_CAT_IMAGE} alt="Games" className="w-4 h-4 rounded object-cover" />
                <span>Multiplayer Games</span>
              </li>
              <li className="flex items-center gap-2">
                <img src={VIDEO_CAT_IMAGE} alt="Video Calls" className="w-4 h-4 rounded object-cover" />
                <span>Video Calls</span>
              </li>
              <li className="flex items-center gap-2">
                <img src={CHAT_CAT_IMAGE} alt="Live Chat" className="w-4 h-4 rounded object-cover" />
                <span>Live Chat</span>
              </li>
            </ul>
          </div>

          {/* Legal Section */}
          <div>
            <h3 className="text-sm font-semibold mb-3 text-foreground">
              Legal
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-primary transition-colors opacity-50 cursor-not-allowed" onClick={(e) => e.preventDefault()}>
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors opacity-50 cursor-not-allowed" onClick={(e) => e.preventDefault()}>
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors opacity-50 cursor-not-allowed" onClick={(e) => e.preventDefault()}>
                  Cookies
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border/50 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {currentYear} Flickzy. All rights reserved.</p>
          <p className="text-xs">
            Made with <span className="text-primary">♥</span> for bringing people together
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
