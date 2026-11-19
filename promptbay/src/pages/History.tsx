import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Trash2, Copy, Check, Clock,
  BookOpen, Image, FileText, Video, X, Download,
  ChevronDown, ChevronUp, AlertTriangle, Archive,
  ChevronRight
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import Tooltip from '../components/ui/Tooltip';
import type { HistoryItem } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { fetchPrompts as fetchRemotePrompts, deletePromptAPI } from '../services/api';

type FilterType = 'all' | 'story' | 'image' | 'flyer' | 'video' | 'logo';

const FILTER_OPTIONS: { value: FilterType; label: string; icon: React.FC<{ className?: string }> }[] = [
  { value: 'all', label: 'All Types', icon: Archive },
  { value: 'story', label: 'Stories', icon: BookOpen },
  { value: 'image', label: 'Images', icon: Image },
  { value: 'flyer', label: 'Flyers', icon: FileText },
  { value: 'video', label: 'Videos', icon: Video },
];

export default function History() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [loading, setLoading] = useState(true);
  const [_actionLoading, setActionLoading] = useState(false);
  const { user } = useAuth();
  const [localHistory, setLocalHistory] = useLocalStorage<HistoryItem[]>('prompt-history', []);
  const [remoteHistory, setRemoteHistory] = useState<HistoryItem[]>([]);

  const history = user ? remoteHistory : localHistory;

  // Fetch remote prompts when signed in
  useEffect(() => {
    const loadRemote = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const data = await fetchRemotePrompts(user.id);
        setRemoteHistory(data.prompts || []);
      } catch (err) {
        console.warn('Failed to fetch remote prompts, using local:', err);
      } finally {
        setLoading(false);
      }
    };
    loadRemote();
  }, [user]);

  // Filtered and sorted history
  const filteredHistory = useMemo(() => {
    let result = [...history];

    if (filter !== 'all') {
      result = result.filter(item => item.type === filter);
    }

    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(item =>
        item.prompt.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) =>
      sortOrder === 'newest'
        ? b.timestamp - a.timestamp
        : a.timestamp - b.timestamp
    );

    return result;
  }, [history, filter, search, sortOrder]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    setActionLoading(true);

    if (user) {
      try {
        await deletePromptAPI(id);
        setRemoteHistory(prev => prev.filter(item => item.id !== id));
      } catch {
        setRemoteHistory(prev => prev.filter(item => item.id !== id));
      }
    } else {
      setLocalHistory(prev => prev.filter(item => item.id !== id));
    }

    if (expandedItem === id) setExpandedItem(null);
    setActionLoading(false);
  };

  const handleClearAll = async () => {
    setActionLoading(true);

    if (user) {
      try {
        for (const item of remoteHistory) {
          await deletePromptAPI(item.id);
        }
      } catch {
        // Continue even if some fail
      }
      setRemoteHistory([]);
    } else {
      setLocalHistory([]);
    }

    setShowClearConfirm(false);
    setExpandedItem(null);
    setActionLoading(false);
  };

  const handleExport = (item: HistoryItem) => {
    const blob = new Blob([item.prompt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `promptbay-${item.type}-${new Date(item.timestamp).toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAll = () => {
    const content = filteredHistory
      .map(item => `--- ${item.type.toUpperCase()} | ${new Date(item.timestamp).toLocaleString()} ---\n${item.prompt}`)
      .join('\n\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `promptbay-all-prompts-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'story': return BookOpen;
      case 'image': return Image;
      case 'flyer': return FileText;
      case 'video': return Video;
      default: return Archive;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'story': return 'text-violet-500 bg-violet-500/10';
      case 'image': return 'text-emerald-500 bg-emerald-500/10';
      case 'flyer': return 'text-amber-500 bg-amber-500/10';
      case 'video': return 'text-rose-500 bg-rose-500/10';
      default: return 'text-muted-foreground bg-surface';
    }
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp || isNaN(timestamp)) return '';

    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return '';

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">Prompt History</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {history.length} prompt{history.length !== 1 ? 's' : ''} saved
          </p>
        </div>
        {history.length > 0 && !loading && (
          <div className="flex gap-2">
            <button
              onClick={handleExportAll}
              className="px-4 py-2 bg-surface border border-border rounded-lg text-sm font-medium hover:border-primary/50 hover:text-primary transition flex items-center gap-2"
            >
              <Download size={14} /> Export All
            </button>
            <button
              onClick={() => setShowClearConfirm(true)}
              className="px-4 py-2 bg-surface border border-red-500/30 rounded-lg text-sm font-medium text-red-500 hover:bg-red-500/10 transition flex items-center gap-2"
            >
              <Trash2 size={14} /> Clear All
            </button>
          </div>
        )}
      </div>

      {/* Clear All Confirmation */}
      <AnimatePresence>
        {showClearConfirm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 bg-red-500/5 border border-red-500/20 rounded-xl flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <div>
                <p className="font-medium text-sm">Delete all prompt history?</p>
                <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-surface transition"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                className="px-3 py-1.5 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
              >
                Delete All
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search & Filter Bar */}
      {history.length > 0 && !loading && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search prompts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-border bg-surface text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-border transition"
              >
                <X size={14} className="text-muted-foreground" />
              </button>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {FILTER_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                title={opt.label}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  filter === opt.value
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-surface border border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
                }`}
              >
                <opt.icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{opt.label}</span>
              </button>
            ))}
            <button
              onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
              title={sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-lg text-xs font-medium bg-surface border border-border text-muted-foreground hover:text-foreground transition"
            >
              {sortOrder === 'newest' ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
              <span className="hidden sm:inline">{sortOrder === 'newest' ? 'Newest' : 'Oldest'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Skeleton Loading */}
      {loading && (
        <div className="space-y-3">
          <SkeletonLoader type="list" count={5} />
        </div>
      )}

      {/* Content */}
      {!loading && (
        <>
          {/* Empty State */}
          {history.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12 sm:py-20 px-4"
            >
              <Archive className="w-10 h-10 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground opacity-30" />
              <h3 className="text-base sm:text-lg font-semibold mb-1 sm:mb-2">No prompts yet</h3>
              <p className="text-muted-foreground text-xs sm:text-sm max-w-xs sm:max-w-sm mx-auto mb-4 sm:mb-6">
                Generated prompts will appear here. Start by creating a prompt in any of the generators.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {FILTER_OPTIONS.filter(o => o.value !== 'all').map(opt => (
                  <a
                    key={opt.value}
                    href={`/${opt.value}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-surface border border-border rounded-lg text-xs sm:text-sm hover:border-primary/50 hover:text-primary transition"
                  >
                    <opt.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">{opt.label}</span>
                  </a>
                ))}
              </div>
            </motion.div>
          )}

          {/* Empty Search Results */}
          {history.length > 0 && filteredHistory.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-10 sm:py-16 px-4"
            >
              <Search className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 text-muted-foreground opacity-30" />
              <p className="text-muted-foreground text-sm">No prompts match your search.</p>
              <button
                onClick={() => { setSearch(''); setFilter('all'); }}
                className="mt-2 text-xs sm:text-sm text-primary hover:underline"
              >
                Clear filters
              </button>
            </motion.div>
          )}

          {/* History List */}
          {filteredHistory.length > 0 && (
            <div className="space-y-3">
              {filteredHistory.map((item, index) => {
                const TypeIcon = getTypeIcon(item.type);
                const isExpanded = expandedItem === item.id;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="border border-border rounded-xl bg-surface/30 hover:bg-surface/50 transition-colors overflow-hidden"
                  >
                    {/* Collapsed Row */}
                    <div
                      className="flex items-center gap-4 p-4 cursor-pointer"
                      onClick={() => setExpandedItem(isExpanded ? null : item.id)}
                    >
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${getTypeColor(item.type)}`}>
                        <TypeIcon className="w-3.5 h-3.5" />
                        {item.type}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {item.prompt.split('\n')[0]?.replace(/^\[.*?\]\s*/, '') || 'Untitled prompt'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {item.prompt.split('\n').slice(1, 3).join(' · ').substring(0, 100)}
                        </p>
                      </div>

                      <span className="text-xs text-muted-foreground flex-shrink-0 hidden sm:flex items-center gap-1">
                        <Clock size={12} />
                        {formatDate(item.timestamp)}
                      </span>

                      <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                        <Tooltip text="Copy prompt">
                          <button
                            onClick={() => handleCopy(item.prompt, item.id)}
                            className="p-1.5 rounded-lg hover:bg-surface transition text-muted-foreground hover:text-primary"
                          >
                            {copiedId === item.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                          </button>
                        </Tooltip>
                        <Tooltip text="Download as .txt">
                          <button
                            onClick={() => handleExport(item)}
                            className="p-1.5 rounded-lg hover:bg-surface transition text-muted-foreground hover:text-primary"
                          >
                            <Download size={14} />
                          </button>
                        </Tooltip>
                        <Tooltip text="Delete">
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition text-muted-foreground hover:text-red-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        </Tooltip>
                        <ChevronRight
                          size={16}
                          className={`text-muted-foreground transition-transform ml-1 ${isExpanded ? 'rotate-90' : ''}`}
                        />
                      </div>
                    </div>

                    {/* Expanded Content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-border"
                        >
                          <div className="p-4 bg-background/30">
                            <div className="flex items-center gap-2 mb-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider ${getTypeColor(item.type)}`}>
                                {item.type}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(item.timestamp).toLocaleString('en-US', {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <pre className="text-xs font-mono whitespace-pre-wrap bg-surface p-4 rounded-lg border border-border max-h-72 overflow-y-auto leading-relaxed">
                              {item.prompt}
                            </pre>
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => handleCopy(item.prompt, item.id)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-primary text-white hover:bg-primary/90 transition"
                              >
                                {copiedId === item.id ? <Check size={12} /> : <Copy size={12} />}
                                {copiedId === item.id ? 'Copied!' : 'Copy Prompt'}
                              </button>
                              <button
                                onClick={() => handleExport(item)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-surface border border-border hover:border-primary/30 transition"
                              >
                                <Download size={12} /> Download .txt
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-surface border border-red-500/30 text-red-500 hover:bg-red-500/10 transition ml-auto"
                              >
                                <Trash2 size={12} /> Delete
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Footer Info */}
      {filteredHistory.length > 0 && !loading && (
        <p className="text-xs text-muted-foreground text-center mt-6">
          Showing {filteredHistory.length} of {history.length} prompt{history.length !== 1 ? 's' : ''}
          {filter !== 'all' && ` (filtered by ${filter})`}
          {search && ` (search: "${search}")`}
        </p>
      )}
    </div>
  );
}