import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Activity, Users,
  FileText, Clock, Calendar,
  ArrowUp, ArrowDown, Minus, AlertTriangle
} from 'lucide-react';
import { fetchAdminAnalytics } from '../../services/api';

interface PromptsByType {
  type: string;
  count: number;
  percentage: number;
}

interface TopUser {
  name: string;
  email: string;
  prompts: number;
}

interface HourlyActivity {
  hour: number;
  count: number;
}

interface AnalyticsData {
  promptsByType: PromptsByType[];
  topUsers: TopUser[];
  hourlyActivity: HourlyActivity[];
  totalPrompts: number;
  promptsThisWeek: number;
  promptsThisMonth: number;
  avgPromptsPerDay: number;
  trend: 'up' | 'down' | 'stable';
}

const typeColors: Record<string, string> = {
  Story: 'bg-violet-500',
  Image: 'bg-emerald-500',
  Flyer: 'bg-amber-500',
  Logo: 'bg-rose-500',
  Video: 'bg-blue-500',
};

export default function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await fetchAdminAnalytics();
        setData(result);
      } catch (err) {
        console.error('Failed to load analytics:', err);
        setError('Failed to load analytics data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Analytics</h1>
        </div>
        <div className="p-6 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <p className="text-sm">{error || 'No data available.'}</p>
        </div>
      </div>
    );
  }

  const maxHourlyCount = Math.max(...data.hourlyActivity.map(h => h.count), 1);
  const TrendIcon = data.trend === 'up' ? ArrowUp : data.trend === 'down' ? ArrowDown : Minus;
  const trendColor = data.trend === 'up' ? 'text-emerald-500' : data.trend === 'down' ? 'text-red-500' : 'text-amber-500';
  const trendLabel = data.trend === 'up' ? 'Growing' : data.trend === 'down' ? 'Declining' : 'Stable';

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground text-sm mt-1">Track usage patterns and platform performance.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium flex items-center gap-1 ${trendColor}`}>
            <TrendIcon size={14} /> {trendLabel}
          </span>
          <div className="flex gap-2 ml-2">
            {(['7d', '30d', '90d'] as const).map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  timeRange === range
                    ? 'bg-primary text-white'
                    : 'bg-surface border border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Prompts', value: data.totalPrompts.toLocaleString(), icon: FileText, color: 'text-violet-500', bg: 'bg-violet-500/10' },
          { label: 'This Week', value: data.promptsThisWeek.toLocaleString(), icon: Calendar, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'This Month', value: data.promptsThisMonth.toLocaleString(), icon: BarChart3, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          { label: 'Avg Per Day', value: data.avgPromptsPerDay.toLocaleString(), icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-5 bg-surface border border-border rounded-xl"
          >
            <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center mb-3`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{card.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prompts by Type */}
        <div className="p-6 bg-surface border border-border rounded-xl">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <FileText size={18} className="text-primary" />
            Prompts by Type
          </h3>
          {data.promptsByType.every(t => t.count === 0) ? (
            <div className="text-center py-8 text-muted-foreground">
              <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No data yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.promptsByType.map(type => (
                <div key={type.type}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">{type.type}</span>
                    <span className="text-xs text-muted-foreground">{type.count} ({type.percentage}%)</span>
                  </div>
                  <div className="h-2 bg-border rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${typeColors[type.type] || 'bg-primary'}`}
                      style={{ width: `${type.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Users */}
        <div className="p-6 bg-surface border border-border rounded-xl">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Users size={18} className="text-primary" />
            Top Users
          </h3>
          {data.topUsers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No user data yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.topUsers.map((user, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}</span>
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users size={14} className="text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-[10px] text-muted-foreground">{user.prompts} prompts</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hourly Activity */}
        <div className="p-6 bg-surface border border-border rounded-xl lg:col-span-2">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Clock size={18} className="text-primary" />
            Hourly Activity (24h)
          </h3>
          {maxHourlyCount === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No activity in the last 24 hours.</p>
            </div>
          ) : (
            <div className="flex items-end gap-1 h-32">
              {data.hourlyActivity.map(hour => (
                <div key={hour.hour} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full bg-primary/20 hover:bg-primary/40 transition rounded-t transition-all duration-300"
                    style={{ height: `${(hour.count / maxHourlyCount) * 100}%` }}
                    title={`${hour.hour}:00 - ${hour.count} prompts`}
                  />
                  {hour.hour % 6 === 0 && (
                    <span className="text-[9px] text-muted-foreground">{hour.hour}h</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}