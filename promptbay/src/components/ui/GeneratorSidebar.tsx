import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Clock, Copy, Check,
  Eye, Trash2, MoreHorizontal, Search, X
} from 'lucide-react';
import type { HistoryItem } from '../../types';
import { useToast } from './Toast';

interface GeneratorSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  history: HistoryItem[];
  generatorType: 'story' | 'image' | 'flyer' | 'logo' | 'video';
  onSelectPrompt: (prompt: HistoryItem) => void;
  onDeletePrompt?: (id: string) => void;
}

export default function GeneratorSidebar({
  isOpen,
  onToggle,
  history,
  generatorType,
  onSelectPrompt,
  onDeletePrompt,
}: GeneratorSidebarProps) {
  const [search, setSearch] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { addToast } = useToast();

  const filteredHistory = history.filter(item => {
    if (!item || !item.type) return false;
    if (item.type !== generatorType) return false;
    if (!search.trim()) return true;

    const query = search.toLowerCase().trim();
    const promptText = (item.prompt || '').toLowerCase();
    const typeText = (item.type || '').toLowerCase();
    const cleanPrompt = promptText.replace(/\[.*?\]/g, ' ');

    return cleanPrompt.includes(query) || typeText.includes(query);
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setOpenMenuId(null);
    addToast('success', 'Copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleUse = (item: HistoryItem) => {
    onSelectPrompt(item);
    setOpenMenuId(null);
  };

  const handleDelete = (id: string) => {
    if (onDeletePrompt) {
      onDeletePrompt(id);
      setOpenMenuId(null);
      addToast('info', 'Prompt deleted.');
    }
  };

  const formatDate = (timestamp: number | string | undefined) => {
    if (!timestamp) return '';

    const ts = typeof timestamp === 'string' ? new Date(timestamp).getTime() : timestamp;
    if (isNaN(ts) || ts <= 0) return '';

    const date = new Date(ts);
    if (isNaN(date.getTime())) return '';

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getTypeLabel = () => {
    switch (generatorType) {
      case 'story': return 'Story';
      case 'image': return 'Image';
      case 'flyer': return 'Flyer';
      case 'logo': return 'Logo';
      case 'video': return 'Video';
    }
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-background border-r border-border">
      <div className="flex items-center justify-between p-3 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-primary" />
          <h3 className="font-bold text-sm">{getTypeLabel()} History</h3>
          <span className="text-[10px] text-muted-foreground bg-surface px-1.5 py-0.5 rounded-full">
            {filteredHistory.length}
          </span>
        </div>
        <button
          onClick={onToggle}
          className="p-1 rounded-md hover:bg-surface transition-colors text-muted-foreground hover:text-foreground"
          title="Minimize sidebar"
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      <div className="px-3 py-2 border-b border-border flex-shrink-0">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search prompts..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-8 py-1.5 rounded-lg border border-border bg-surface text-xs focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-border transition text-muted-foreground"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredHistory.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="w-6 h-6 mx-auto mb-1.5 opacity-30" />
            <p className="text-[11px]">
              {search.trim() ? 'No prompts match your search' : `No ${getTypeLabel().toLowerCase()} prompts yet`}
            </p>
          </div>
        )}

        {filteredHistory.map(item => {
          // Use rawPrompt for sidebar preview (clean structured format)
          // Fall back to prompt if rawPrompt doesn't exist
          const sourceText = item.rawPrompt || item.prompt || '';

          // Extract logline as title
          const loglineMatch = sourceText.match(/\[LOGLINE\]\s*(.+)/);
          const title = loglineMatch 
            ? loglineMatch[1].trim().substring(0, 60)
            : sourceText.replace(/\[.*?\]/g, '').replace(/\n/g, ' ').substring(0, 60).trim();

          // For the preview line below the title, show a snippet
          const preview = sourceText
            .replace(/\[LOGLINE\].*?\n/, '')  // Remove logline since it's the title
            .replace(/\[.*?\]/g, '')
            .replace(/\n/g, ' ')
            .substring(0, 60)
            .trim();

          const itemDate = formatDate(item.timestamp || (item as any).created_at);

          return (
            <div
              key={item.id}
              className="group flex items-center gap-2 px-2.5 py-2 rounded-lg border border-transparent hover:border-border hover:bg-surface/50 transition-all cursor-pointer"
              onClick={() => handleUse(item)}
            >
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-foreground truncate leading-relaxed font-medium">
                  {title || 'Untitled prompt'}
                </p>
                <p className="text-[10px] text-foreground truncate leading-relaxed">
                  {preview || 'Untitled prompt'}
                </p>
                {itemDate && (
                  <p className="text-[10px] text-muted-foreground">
                    {itemDate}
                  </p>
                )}
              </div>

              <div className="relative flex-shrink-0" ref={openMenuId === item.id ? menuRef : undefined}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenuId(openMenuId === item.id ? null : item.id);
                  }}
                  className="p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-surface transition-all text-muted-foreground"
                  title="More options"
                >
                  <MoreHorizontal size={14} />
                </button>

                <AnimatePresence>
                  {openMenuId === item.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 top-full mt-1 w-36 bg-surface border border-border rounded-lg shadow-xl z-50 overflow-hidden"
                    >
                      <button
                        onClick={(e) => { e.stopPropagation(); handleUse(item); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-surface/50 transition-colors"
                      >
                        <Eye size={12} /> Use Prompt
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleCopy(item.prompt, item.id); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-surface/50 transition-colors"
                      >
                        {copiedId === item.id ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
                        {copiedId === item.id ? 'Copied' : 'Copy'}
                      </button>
                      {onDeletePrompt && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-[11px] text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-2 border-t border-border flex-shrink-0">
        <p className="text-[10px] text-muted-foreground text-center">
          Click a prompt to populate the form
        </p>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden lg:block h-full">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="overflow-hidden flex-shrink-0 h-full"
            >
              <div style={{ width: 280 }} className="h-full">
                {sidebarContent}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!isOpen && (
          <button
            onClick={onToggle}
            className="p-2 bg-surface border border-border rounded-r-xl shadow-lg transition-all hover:bg-surface/80 flex-shrink-0 self-start mt-4"
            title="Show history"
          >
            <ChevronRight size={16} />
          </button>
        )}
      </div>

      <div className="lg:hidden">
        <button
          onClick={onToggle}
          className={`fixed z-50 p-2 bg-primary text-white rounded-r-xl shadow-lg transition-all hover:bg-primary/90 ${
            isOpen ? 'left-80 top-4' : 'left-0 top-20'
          }`}
          title={isOpen ? 'Close sidebar' : 'Open history'}
        >
          {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>

        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                onClick={onToggle}
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                className="fixed left-0 top-0 bottom-0 z-50 w-80 shadow-2xl"
              >
                {sidebarContent}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}