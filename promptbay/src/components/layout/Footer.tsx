import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Image, FileText, Video, Library, Clock,
  Mail, Heart, Zap, Sparkles, ArrowUpRight, Command,
  ChevronUp, Lightbulb
} from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../ui/Toast';

const GitHubIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
  </svg>
);

const TwitterIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const productLinks = [
  { to: '/story', label: 'Story Generator', icon: BookOpen, description: 'Craft fatal narratives' },
  { to: '/image', label: 'Image Generator', icon: Image, description: 'Visual prompt engineering' },
  { to: '/flyer', label: 'Flyer Generator', icon: FileText, description: 'Design with precision' },
  { to: '/video', label: 'Video Generator', icon: Video, description: 'Cinematic continuity' },
];

const resourceLinks = [
  { to: '/bible', label: 'Continuity Bible', icon: Library },
  { to: '/history', label: 'Prompt History', icon: Clock },
];

const socialLinks = [
  { href: '#', label: 'GitHub', icon: GitHubIcon },
  { href: '#', label: 'Twitter', icon: TwitterIcon },
  { href: '#', label: 'Contact', icon: Mail },
];

const proTipsList = [
  { icon: Sparkles, tip: 'Use the Continuity Bible for consistent characters across all generations.' },
  { icon: Zap, tip: 'Stack mood words in image prompts for more precise emotional output.' },
  { icon: Heart, tip: 'Save your best prompts to History and reuse them as templates.' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { emailUpdates, setEmailUpdates } = useNotifications();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [showProTipsLocal, setShowProTipsLocal] = useState(false);

  const showProTips = emailUpdates || showProTipsLocal;

  const handleEnableProTips = () => {
    if (isAuthenticated) {
      setEmailUpdates(true);
      addToast('success', 'Pro tips enabled! You\'ll receive product updates and tips.');
    } else {
      setShowProTipsLocal(true);
      addToast('info', 'Pro tips shown for this session. Sign in to save your preferences.');
    }
  };

  const handleDisableProTips = () => {
    if (isAuthenticated) {
      setEmailUpdates(false);
      addToast('info', 'Pro tips and product updates turned off.');
    } else {
      setShowProTipsLocal(false);
    }
  };

  return (
    <footer className="border-t border-border bg-surface/30 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">

          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2 mb-3 sm:mb-4">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-primary rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="text-base sm:text-lg font-bold text-primary tracking-tight">
                PromptBay
              </span>
            </Link>
            <p className="text-[10px] sm:text-xs text-muted-foreground mb-3 sm:mb-4 leading-relaxed">
              One shot. One kill. Every prompt lethal. Build story, image, flyer, and video prompts with surgical precision.
            </p>
            <div className="flex items-center gap-2 sm:gap-3">
              {socialLinks.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 sm:p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-surface border border-transparent hover:border-border transition-all duration-200"
                  aria-label={link.label}
                >
                  <link.icon size={14} className="sm:w-4 sm:h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 sm:mb-4">
              Generators
            </h4>
            <ul className="space-y-1 sm:space-y-2">
              {productLinks.map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group flex items-start gap-2 sm:gap-3 p-1.5 sm:p-2 -ml-1.5 sm:-ml-2 rounded-lg hover:bg-surface transition-colors duration-200"
                  >
                    <link.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 mt-0.5 text-primary flex-shrink-0" />
                    <div>
                      <span className="text-[10px] sm:text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                        {link.label}
                      </span>
                      <p className="text-[9px] sm:text-xs text-muted-foreground mt-0.5">
                        {link.description}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 sm:mb-4">
              Resources
            </h4>
            <ul className="space-y-1 sm:space-y-2">
              {resourceLinks.map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2 -ml-1.5 sm:-ml-2 rounded-lg hover:bg-surface transition-colors duration-200 text-[10px] sm:text-sm text-muted-foreground hover:text-foreground"
                  >
                    <link.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h4 className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-4 sm:mt-6 mb-2 sm:mb-4">
              Keyboard Shortcuts
            </h4>
            <ul className="space-y-1.5 sm:space-y-2 text-[10px] sm:text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5 sm:gap-2">
                <kbd className="px-1.5 py-0.5 bg-surface border border-border rounded text-[9px] sm:text-[10px] font-mono">
                  <Command size={9} className="inline mr-0.5" />+ Enter
                </kbd>
                <span>Generate prompt</span>
              </li>
              <li className="flex items-center gap-1.5 sm:gap-2">
                <kbd className="px-1.5 py-0.5 bg-surface border border-border rounded text-[9px] sm:text-[10px] font-mono">
                  <Command size={9} className="inline mr-0.5" />+ K
                </kbd>
                <span>Search history</span>
              </li>
              <li className="flex items-center gap-1.5 sm:gap-2">
                <kbd className="px-1.5 py-0.5 bg-surface border border-border rounded text-[9px] sm:text-[10px] font-mono">
                  <Command size={9} className="inline mr-0.5" />+ D
                </kbd>
                <span>Toggle dark mode</span>
              </li>
              <li className="flex items-center gap-1.5 sm:gap-2">
                <kbd className="px-1.5 py-0.5 bg-surface border border-border rounded text-[9px] sm:text-[10px] font-mono">
                  <Command size={9} className="inline mr-0.5" />+ 1-7
                </kbd>
                <span>Navigate pages</span>
              </li>
            </ul>
          </div>

          {/* Pro Tips Column */}
          <div>
            <h4 className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 sm:mb-4">
              Pro Tips
            </h4>

            {showProTips ? (
              <>
                <ul className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
                  {proTipsList.map((item, index) => (
                    <li key={index} className="flex items-start gap-2 sm:gap-3">
                      <item.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 mt-0.5 text-accent flex-shrink-0" />
                      <p className="text-[10px] sm:text-xs text-muted-foreground leading-relaxed">{item.tip}</p>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={handleDisableProTips}
                  className="text-[10px] sm:text-[11px] text-muted-foreground hover:text-foreground transition flex items-center gap-1"
                >
                  <ChevronUp size={11} className="sm:w-3 sm:h-3" />
                  Hide pro tips
                </button>
              </>
            ) : (
              <div className="p-3 sm:p-4 rounded-xl border border-dashed border-border text-center">
                <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1.5 sm:mb-2 text-muted-foreground opacity-40" />
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-2 sm:mb-3 leading-relaxed">
                  Enable product updates to unlock pro tips, feature announcements, and prompt engineering guides.
                </p>
                <button
                  onClick={handleEnableProTips}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-primary text-white rounded-lg text-[10px] sm:text-xs font-medium hover:bg-primary/90 transition"
                >
                  <Sparkles size={11} className="sm:w-3 sm:h-3" />
                  Show Pro Tips
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 text-[9px] sm:text-xs text-muted-foreground text-center sm:text-left">
              <span>&copy; {currentYear} PromptBay</span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">Crafted with</span>
              <Heart className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-red-500 fill-red-500 hidden sm:inline" />
              <span className="hidden sm:inline">for creators who demand precision.</span>
              <span className="sm:hidden text-[9px]">— Where every prompt hits.</span>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 text-[9px] sm:text-xs text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <span className="text-border">|</span>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
              <span className="text-border">|</span>
              <a href="#" className="hover:text-foreground transition-colors flex items-center gap-1">
                Changelog <ArrowUpRight size={8} className="sm:w-2.5 sm:h-2.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}