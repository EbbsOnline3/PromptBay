import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HelpCircle, BookOpen, MessageCircle, Mail, ExternalLink,
  ChevronDown, Search, Zap, FileText, Video,
  Image, Library, ArrowLeft, GraduationCap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../components/ui/Toast';

interface FAQ {
  question: string;
  answer: string;
  category: 'getting-started' | 'generators' | 'bible' | 'account' | 'troubleshooting';
}

const faqs: FAQ[] = [
  {
    question: 'What is PromptBay?',
    answer: 'PromptBay is a precision prompt engineering studio that helps you craft perfectly structured prompts for AI tools like ChatGPT, Midjourney, DALL·E, Stable Diffusion, and Runway. Instead of guessing what works, you fill in guided forms and PromptBay assembles lethal prompts every time.',
    category: 'getting-started',
  },
  {
    question: 'How do I create my first prompt?',
    answer: 'Click on any generator in the navigation bar — Story, Image, Flyer, or Video. Fill in the form fields (tooltips are available for every input if you need help). Click "Generate Prompt" and your perfectly structured prompt will appear. Copy it and paste into your AI tool of choice.',
    category: 'getting-started',
  },
  {
    question: 'Is PromptBay free to use?',
    answer: 'Yes! PromptBay is completely free. Create an account to save your prompts, bible entries, and settings across sessions. No credit card required.',
    category: 'getting-started',
  },
  {
    question: 'What is the Continuity Bible?',
    answer: 'The Continuity Bible is your personal database of characters, locations, and props. Define them once, and they become available in all generators — especially the Video Generator for multi-clip sequences. This ensures your characters look and behave consistently across every generation.',
    category: 'bible',
  },
  {
    question: 'How do I use the Bible with Video Generator?',
    answer: 'In the Video Generator, switch to Multi-Clip Sequence mode. Each clip has dropdowns to select characters and locations from your Bible. When you generate prompts, the full Bible descriptions are automatically included, ensuring perfect continuity across all clips.',
    category: 'bible',
  },
  {
    question: 'Can I export my Bible data?',
    answer: 'Yes! Go to the Continuity Bible page, scroll to the bottom, and click "Export Bible (JSON)". You can import this file later or share it with others. All your characters, locations, and props are preserved.',
    category: 'bible',
  },
  {
    question: 'What does each generator do?',
    answer: 'Story Generator creates narrative prompts with full character development, plot structure, and world-building. Image Generator builds visual prompts with camera specs, lighting, and style references. Flyer Generator designs event flyers with typography and layout controls. Video Generator handles both single clips and multi-clip sequences with continuity locks.',
    category: 'generators',
  },
  {
    question: 'How do I get the best image results?',
    answer: 'Be as specific as possible. Describe the subject in detail (appearance, clothing, props), set the environment and lighting, choose a camera angle and lens, and select an art style. The more fields you fill in, the more precise your output will be. Check the tooltips for examples.',
    category: 'generators',
  },
  {
    question: 'Why should I create an account?',
    answer: 'With an account, your prompt history, Continuity Bible, and all settings are saved and accessible across sessions. You can also export your data, customize notifications, and manage your privacy preferences. Anonymous users can still use all generators, but data won\'t persist.',
    category: 'account',
  },
  {
    question: 'How do I change my password?',
    answer: 'Go to Settings → Account tab. Enter your current password and a new password (8 to 128 characters), then click "Save Changes".',
    category: 'account',
  },
  {
    question: 'How do I delete my account?',
    answer: 'Go to Settings → Account tab, scroll to the Danger Zone section, click "Delete Account", then type DELETE to confirm. This permanently removes your account and all associated data.',
    category: 'account',
  },
  {
    question: 'My prompt history is empty — where did my prompts go?',
    answer: 'If you were using PromptBay anonymously and then signed in or cleared your browser data, your anonymous history may be lost. Always create an account to keep your data safe. Also check Settings → Privacy — make sure "Store prompt history" is toggled on.',
    category: 'troubleshooting',
  },
  {
    question: 'The preview isn\'t showing my changes.',
    answer: 'The live preview in the Flyer Generator updates in real-time as you type. If it\'s not visible, make sure the "Show Preview" toggle is on (eye icon in the top right of the generator). On mobile, the preview is hidden by default to save space.',
    category: 'troubleshooting',
  },
  {
    question: 'Can I use PromptBay offline?',
    answer: 'PromptBay requires an internet connection. Drafts and some preferences are stored in your browser, while account data and saved content can be sent to the PromptBay API. Story and enhancement prompts may be sent to Groq or DeepSeek, and image prompts are sent to Together AI.',
    category: 'troubleshooting',
  },
];

const categories = [
  { key: 'all', label: 'All Questions', icon: HelpCircle },
  { key: 'getting-started', label: 'Getting Started', icon: Zap },
  { key: 'generators', label: 'Generators', icon: FileText },
  { key: 'bible', label: 'Continuity Bible', icon: Library },
  { key: 'account', label: 'Account', icon: BookOpen },
  { key: 'troubleshooting', label: 'Troubleshooting', icon: MessageCircle },
];

const quickLinks = [
  { to: '/story', label: 'Story Generator', icon: BookOpen },
  { to: '/image', label: 'Image Generator', icon: Image },
  { to: '/flyer', label: 'Flyer Generator', icon: FileText },
  { to: '/video', label: 'Video Generator', icon: Video },
  { to: '/bible', label: 'Continuity Bible', icon: Library },
  { to: '/settings', label: 'Settings', icon: Zap },
  { to: '/tutorials', label: 'Tutorials', icon: GraduationCap },
];

export default function HelpSupport() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const { addToast } = useToast();

  const filteredFAQs = faqs.filter(faq => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch = !search.trim() ||
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      addToast('warning', 'Please fill in all fields before sending.');
      return;
    }
    // Simulate sending
    setContactSent(true);
    addToast('success', 'Your message has been sent. We\'ll get back to you soon!');
    setContactForm({ name: '', email: '', message: '' });
    setTimeout(() => setContactSent(false), 3000);
  };

  const inputClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200";
  const textareaClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-y min-h-[100px]";

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-4"
        >
          <ArrowLeft size={14} />
          Back to PromptBay
        </Link>
        <h2 className="text-2xl sm:text-3xl font-bold mb-2">Help & Support</h2>
        <p className="text-muted-foreground">Find answers, learn the ropes, or get in touch with us</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search for answers..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={`${inputClass} pl-10 text-base`}
            />
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  activeCategory === cat.key
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-surface border border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
                }`}
              >
                <cat.icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            ))}
          </div>

          {/* FAQ List */}
          <div className="space-y-3">
            {filteredFAQs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium mb-1">No results found</p>
                <p className="text-sm">Try a different search term or category.</p>
              </div>
            ) : (
              filteredFAQs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="border border-border rounded-xl overflow-hidden bg-surface/30"
                >
                  <button
                    onClick={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-surface/50 transition-colors"
                  >
                    <span className="text-sm font-medium pr-4">{faq.question}</span>
                    <ChevronDown
                      size={16}
                      className={`text-muted-foreground flex-shrink-0 transition-transform ${
                        expandedFAQ === index ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {expandedFAQ === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-border"
                      >
                        <div className="p-4 bg-surface/20">
                          <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))
            )}
          </div>

          {/* Contact Form */}
          <div className="p-6 bg-surface border border-border rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Mail size={20} className="text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Still need help?</h3>
                <p className="text-sm text-muted-foreground">Send us a message and we'll get back to you</p>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Name</label>
                  <input
                    className={inputClass}
                    placeholder="Your name"
                    value={contactForm.name}
                    onChange={e => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <input
                    type="email"
                    className={inputClass}
                    placeholder="you@example.com"
                    value={contactForm.email}
                    onChange={e => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Message</label>
                <textarea
                  className={textareaClass}
                  rows={4}
                  placeholder="Describe your issue or question..."
                  value={contactForm.message}
                  onChange={e => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                />
              </div>
              <button
                type="submit"
                disabled={contactSent}
                className="px-6 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition flex items-center gap-2 disabled:opacity-50"
              >
                <Mail size={16} />
                {contactSent ? 'Message Sent!' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Links */}
          <div className="p-5 bg-surface border border-border rounded-xl">
            <h4 className="font-semibold text-sm mb-3">Quick Links</h4>
            <div className="space-y-1">
              {quickLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-surface/50 transition-colors"
                >
                  <link.icon size={14} />
                  {link.label}
                  <ExternalLink size={12} className="ml-auto opacity-40" />
                </Link>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="p-5 bg-primary/5 border border-primary/20 rounded-xl">
            <h4 className="font-semibold text-sm mb-3 text-primary">Pro Tips</h4>
            <ul className="space-y-3 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                Use the Continuity Bible for consistent characters across all your video clips.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                Stack mood words in image prompts for more emotionally precise results.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                Save frequently used prompts to History and reuse them as templates.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
