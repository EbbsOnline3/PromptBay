import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, FileText, MessageSquare, TrendingUp,
  Activity, Zap, AlertTriangle,
} from 'lucide-react';
import { fetchAdminDashboard } from '../../services/api';

interface DashboardStats {
  totalUsers: number;
  totalPrompts: number;
  totalFeedback: number;
  activeToday: number;
  promptsToday: number;
  avgPromptsPerUser: number;
  topGenerator: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchAdminDashboard();
        setStats(data.stats);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
        setError('Failed to load dashboard data. Make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const quickStats = [
    { label: 'Total Users', value: stats?.totalUsers ?? '--', icon: Users, color: 'text-violet-500', bg: 'bg-violet-500/10' },
    { label: 'Total Prompts', value: stats?.totalPrompts ?? '--', icon: FileText, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Active Today', value: stats?.activeToday ?? '--', icon: Activity, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { label: 'Prompts Today', value: stats?.promptsToday ?? '--', icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back, admin. Here's what's happening.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <p className="text-sm text-amber-600 dark:text-amber-400">{error}</p>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {quickStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-5 bg-surface border border-border rounded-xl"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
            <div className="text-2xl font-bold">{loading ? '...' : stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Detailed Info */}
        <div className="p-6 bg-surface border border-border rounded-xl">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Activity size={18} className="text-primary" />
            Platform Overview
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-sm text-muted-foreground">Average Prompts per User</span>
              <span className="text-sm font-semibold">{loading ? '...' : stats?.avgPromptsPerUser ?? '--'}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-sm text-muted-foreground">Top Generator</span>
              <span className="text-sm font-semibold capitalize">{loading ? '...' : stats?.topGenerator ?? '--'}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-sm text-muted-foreground">Total Feedback Items</span>
              <span className="text-sm font-semibold">{loading ? '...' : stats?.totalFeedback ?? '--'}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-muted-foreground">Active Users Today</span>
              <span className="text-sm font-semibold">{loading ? '...' : stats?.activeToday ?? '--'}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-6 bg-surface border border-border rounded-xl">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Zap size={18} className="text-primary" />
            Quick Actions
          </h3>
          <div className="space-y-2">
            {[
              { label: 'View All Users', icon: Users, color: 'text-violet-500', path: '/admin/users' },
              { label: 'Review Feedback', icon: MessageSquare, color: 'text-amber-500', path: '/admin/feedback' },
              { label: 'Moderate Prompts', icon: FileText, color: 'text-emerald-500', path: '/admin/prompts' },
              { label: 'View Analytics', icon: TrendingUp, color: 'text-blue-500', path: '/admin/analytics' },
            ].map((action, i) => (
              <Link
                key={i}
                to={action.path}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface/50 transition text-sm text-muted-foreground hover:text-foreground"
              >
                <action.icon size={16} className={action.color} />
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}