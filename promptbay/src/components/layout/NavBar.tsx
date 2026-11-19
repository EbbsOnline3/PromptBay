import { useState, useRef, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Menu, X, Moon, Sun, Home, BookOpen, Image, FileText, Video, Library, Clock,
  LogOut, User, Settings, Bell, HelpCircle, Shield, ChevronRight
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../ui/Toast';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import { useFeedback } from '../../contexts/FeedbackContext';

const links = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/story', label: 'Story', icon: BookOpen },
  { to: '/image', label: 'Image', icon: Image },
  { to: '/flyer', label: 'Flyer', icon: FileText },
  { to: '/video', label: 'Video', icon: Video },
  { to: '/bible', label: 'Bible', icon: Library },
  { to: '/history', label: 'History', icon: Clock },
];

const userMenuItems = [
  { to: '/settings', icon: Settings, label: 'Account Settings' },
  { to: '/settings?tab=notifications', icon: Bell, label: 'Notifications' },
  { to: '/settings?tab=privacy', icon: Shield, label: 'Privacy & Security' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, signOut } = useAuth();
  const { addToast } = useToast();
  const { openFeedback } = useFeedback();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = () => {
    signOut();
    setUserMenuOpen(false);
    addToast('info', 'You have been signed out.');
    setMobileOpen(false);
  };

  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-all duration-200 flex items-center gap-2 px-3 py-2 rounded-lg ${
      isActive
        ? 'bg-primary/10 text-primary font-semibold'
        : 'text-muted-foreground hover:text-foreground hover:bg-surface/50'
    }`;

  const getMobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-primary/10 text-primary font-semibold border-r-2 border-primary'
        : 'text-muted-foreground hover:text-foreground hover:bg-surface/50'
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <NavLink
          to="/"
          className="text-xl font-bold text-primary tracking-tight hover:opacity-80 transition-opacity"
        >
          PromptBay
        </NavLink>

        {/* Desktop links */}
        <div className="hidden xl:flex items-center gap-1">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={getNavLinkClass}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Auth section - Desktop */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-surface transition-colors text-sm"
                >
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <User size={14} className="text-primary" />
                  </div>
                  <span className="text-muted-foreground max-w-[100px] truncate">
                    {user?.name}
                  </span>
                  <ChevronRight
                    size={14}
                    className={`text-muted-foreground transition-transform ${userMenuOpen ? 'rotate-90' : ''}`}
                  />
                </button>

                {/* Dropdown */}
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-64 bg-surface border border-border rounded-xl shadow-xl overflow-hidden z-50"
                    >
                      {/* User Info */}
                      <div className="px-4 py-3 border-b border-border bg-surface/50">
                        <p className="font-medium text-sm truncate">{user?.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                      </div>

                      {/* Menu Items */}
                      <div className="py-1">
                        {userMenuItems.map(item => (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setUserMenuOpen(false)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-surface/50 transition-colors"
                          >
                            <item.icon size={15} />
                            {item.label}
                          </Link>
                        ))}

                        <Link
                          to='/help'
                          onClick={() => {
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-surface/50 transition-colors"
                        >
                          <HelpCircle size={15} />
                          Help & Support
                        </Link>
                      </div>

                      {/* Sign Out */}
                      <div className="border-t border-border py-1">
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <LogOut size={15} />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/signin"
                  className="text-sm text-muted-foreground hover:text-foreground transition px-3 py-1.5 rounded-lg hover:bg-surface"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-3 py-1.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-surface transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun size={18} className="text-amber-400" />
            ) : (
              <Moon size={18} className="text-slate-600" />
            )}
          </button>

          <button
            onClick={() =>openFeedback()}
            className="p-2 rounded-lg hover:bg-surface transition-colors text-muted-foreground hover:text-foreground"
            title="Send feedback"
          >
            <MessageSquare size={18} />
          </button>

          {/* Mobile menu button */}
          <button
            className="xl:hidden p-2 rounded-lg hover:bg-surface transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="xl:hidden bg-background border-b border-border overflow-hidden"
          >
            <div className="py-2">
              {links.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={getMobileNavLinkClass}
                >
                  <link.icon className="w-5 h-5" />
                  {link.label}
                </NavLink>
              ))}

              {/* Mobile auth section */}
              <div className="border-t border-border mt-2 pt-2">
                {isAuthenticated ? (
                  <div className="px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User size={14} className="text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{user?.name}</p>
                        <p className="text-xs">{user?.email}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {userMenuItems.map(item => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-surface transition-colors"
                        >
                          <item.icon size={15} />
                          {item.label}
                        </Link>
                      ))}

                      <Link
                        to="/help"
                        onClick={() => {
                          setMobileOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-surface transition-colors"
                      >
                        <HelpCircle size={15} />
                        Help & Support
                      </Link>
                    </div>

                    <div className="mt-3 pt-3 border-t border-border">
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="px-4 py-3 space-y-2">
                    <Link
                      to="/signin"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center px-4 py-2.5 border border-border rounded-lg text-sm hover:bg-surface transition"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}