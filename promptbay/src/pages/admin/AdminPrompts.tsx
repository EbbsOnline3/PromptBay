import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileText, Search, Eye, Trash2,
  BookOpen, Image, Video, FileText as FlyerIcon, AlertTriangle
} from 'lucide-react';
import { fetchAdminPrompts, deleteAdminPrompt } from '../../services/api';
import { useToast } from '../../components/ui/Toast';

interface PromptData {
  id: string;
  user: string;
  email: string;
  type: 'story' | 'image' | 'flyer' | 'logo' | 'video';
  prompt: string;
  created_at: string;
}

export default function AdminPrompts() {
  const [prompts, setPrompts] = useState<PromptData[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { addToast } = useToast();

  const loadPrompts = async () => {
    try {
      const data = await fetchAdminPrompts(100, 0);
      setPrompts(data.prompts || []);
      setTotal(data.total || 0);
      setError(null);
    } catch (err) {
      console.error('Failed to load prompts:', err);
      setError('Failed to load prompts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrompts();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this prompt? This cannot be undone.')) return;

    setDeletingId(id);
    try {
      await deleteAdminPrompt(id);
      setPrompts(prev => prev.filter(p => p.id !== id));
      addToast('success', 'Prompt deleted.');
    } catch (err) {
      addToast('error', 'Failed to delete prompt.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredPrompts = prompts.filter(p => {
    if (filter !== 'all' && p.type !== filter) return false;
    if (search && !p.prompt.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'story': return BookOpen;
      case 'image': return Image;
      case 'flyer': return FlyerIcon;
      case 'logo': return FlyerIcon;
      case 'video': return Video;
      default: return FileText;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'story': return 'text-violet-500 bg-violet-500/10';
      case 'image': return 'text-emerald-500 bg-emerald-500/10';
      case 'flyer': return 'text-amber-500 bg-amber-500/10';
      case 'logo': return 'text-rose-500 bg-rose-500/10';
      case 'video': return 'text-blue-500 bg-blue-500/10';
      default: return 'text-muted-foreground bg-surface';
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Prompt Moderation</h1>
        <p className="text-muted-foreground text-sm mt-1">{total} total prompts in database</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search prompts..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-surface text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="px-4 py-2.5 rounded-lg border border-border bg-surface text-sm"
        >
          <option value="all">All Types</option>
          <option value="story">Story</option>
          <option value="image">Image</option>
          <option value="flyer">Flyer</option>
          <option value="logo">Logo</option>
          <option value="video">Video</option>
        </select>
      </div>

      {filteredPrompts.length === 0 ? (
        <div className="text-center py-16 bg-surface border border-border rounded-xl">
          <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <h3 className="font-semibold mb-1">{search || filter !== 'all' ? 'No Prompts Found' : 'No Prompts Yet'}</h3>
          <p className="text-sm text-muted-foreground">
            {search || filter !== 'all' ? 'Try a different search or filter.' : 'Generated prompts will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPrompts.map(item => {
            const TypeIcon = getTypeIcon(item.type);
            const isExpanded = expandedId === item.id;
            const preview = item.prompt.replace(/\[.*?\]/g, '').substring(0, 100).trim();

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-border rounded-xl bg-surface/30 overflow-hidden"
              >
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-surface/50 transition"
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${getTypeColor(item.type)}`}>
                    <TypeIcon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{preview || 'Untitled prompt'}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {item.user || 'Unknown'} · {formatDate(item.created_at)} · <span className="capitalize">{item.type}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); setExpandedId(isExpanded ? null : item.id); }}
                      className="p-1.5 rounded hover:bg-border transition text-muted-foreground"
                      title="View prompt"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                      disabled={deletingId === item.id}
                      className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition text-red-500 disabled:opacity-50"
                      title="Delete prompt"
                    >
                      {deletingId === item.id ? (
                        <div className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-border p-4 bg-surface/10">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${getTypeColor(item.type)}`}>
                        {item.type}
                      </span>
                      <span className="text-xs text-muted-foreground">{item.user || 'Unknown'} ({item.email || 'No email'})</span>
                    </div>
                    <pre className="text-xs font-mono whitespace-pre-wrap bg-surface p-4 rounded-lg border border-border max-h-60 overflow-y-auto leading-relaxed">
                      {item.prompt}
                    </pre>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}