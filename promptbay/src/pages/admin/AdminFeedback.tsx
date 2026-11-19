import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquare, Star, Search, AlertTriangle,
  Eye, CheckCircle, Trash2, ChevronDown
} from 'lucide-react';
import { fetchAdminFeedback, updateFeedbackStatus, deleteAdminFeedback } from '../../services/api';
import { useToast } from '../../components/ui/Toast';

interface FeedbackItem {
  id: string;
  user_name: string;
  user_email: string | null;
  rating: number;
  category: 'bug' | 'feature' | 'praise' | 'complaint' | 'other';
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  created_at: string;
}

interface FeedbackStats {
  total: number;
  newCount: number;
  reviewedCount: number;
  resolvedCount: number;
  avgRating: number;
}

export default function AdminFeedback() {
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [stats, setStats] = useState<FeedbackStats>({ total: 0, newCount: 0, reviewedCount: 0, resolvedCount: 0, avgRating: 0 });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { addToast } = useToast();

  const loadFeedback = async () => {
    try {
      const data = await fetchAdminFeedback({
        status: filter !== 'all' ? filter : undefined,
        search: search || undefined,
      });
      setFeedback(data.feedback || []);
      if (data.stats) setStats(data.stats);
      setError(null);
    } catch (err) {
      setError('Failed to load feedback.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeedback();
  }, [filter, search]);

  const handleUpdateStatus = async (id: string, status: 'reviewed' | 'resolved') => {
    setActionLoading(id);
    try {
      await updateFeedbackStatus(id, status);
      setFeedback(prev => prev.map(f => f.id === id ? { ...f, status } : f));
      addToast('success', `Feedback marked as ${status}.`);
    } catch {
      addToast('error', 'Failed to update feedback.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this feedback?')) return;
    setActionLoading(id);
    try {
      await deleteAdminFeedback(id);
      setFeedback(prev => prev.filter(f => f.id !== id));
      addToast('success', 'Feedback deleted.');
    } catch {
      addToast('error', 'Failed to delete feedback.');
    } finally {
      setActionLoading(null);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'bug': return 'text-red-500 bg-red-500/10';
      case 'feature': return 'text-blue-500 bg-blue-500/10';
      case 'praise': return 'text-emerald-500 bg-emerald-500/10';
      case 'complaint': return 'text-amber-500 bg-amber-500/10';
      default: return 'text-muted-foreground bg-surface';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new': return <AlertTriangle size={14} className="text-amber-500" />;
      case 'reviewed': return <Eye size={14} className="text-blue-500" />;
      case 'resolved': return <CheckCircle size={14} className="text-emerald-500" />;
      default: return null;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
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
        <h1 className="text-2xl font-bold">User Feedback</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {stats.total} total · {stats.newCount} new · {stats.avgRating} avg rating
        </p>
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
            placeholder="Search feedback..."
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
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {feedback.length === 0 ? (
        <div className="text-center py-16 bg-surface border border-border rounded-xl">
          <MessageSquare className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <h3 className="font-semibold mb-1">No Feedback Yet</h3>
          <p className="text-sm text-muted-foreground">User feedback will appear here when submitted.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedback.map(item => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-border rounded-xl bg-surface/30 overflow-hidden"
            >
              <div
                className="flex items-center gap-4 p-4 cursor-pointer hover:bg-surface/50 transition"
                onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
              >
                <div className="flex items-center gap-1.5 text-amber-500 flex-shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill={i < item.rating ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{item.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${getCategoryColor(item.category)}`}>
                      {item.category}
                    </span>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      {getStatusIcon(item.status)} {item.status}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground hidden sm:block">{item.user_name}</div>
                <ChevronDown size={16} className={`text-muted-foreground transition-transform ${expandedId === item.id ? 'rotate-180' : ''}`} />
              </div>

              {expandedId === item.id && (
                <div className="border-t border-border p-4 bg-surface/10">
                  <div className="flex items-center gap-4 mb-3 text-xs text-muted-foreground">
                    <span>From: {item.user_name}{item.user_email ? ` (${item.user_email})` : ''}</span>
                    <span>Date: {formatDate(item.created_at)}</span>
                  </div>
                  <p className="text-sm mb-4 leading-relaxed">{item.message}</p>
                  <div className="flex gap-2">
                    {item.status === 'new' && (
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'reviewed')}
                        disabled={actionLoading === item.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition disabled:opacity-50"
                      >
                        {actionLoading === item.id ? (
                          <div className="w-3 h-3 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                        ) : (
                          <Eye size={12} />
                        )}
                        Mark Reviewed
                      </button>
                    )}
                    {item.status !== 'resolved' && (
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'resolved')}
                        disabled={actionLoading === item.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition disabled:opacity-50"
                      >
                        <CheckCircle size={12} /> Resolve
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={actionLoading === item.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition ml-auto disabled:opacity-50"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}