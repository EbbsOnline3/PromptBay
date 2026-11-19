import { getDatabase } from '../connection.js';

interface DashboardStats {
  totalUsers: number;
  totalPrompts: number;
  totalFeedback: number;
  activeToday: number;
  promptsToday: number;
  avgPromptsPerUser: number;
  topGenerator: string;
}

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

export function getDashboardStats(): DashboardStats {
  const db = getDatabase();

  const totalUsers = (db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
  const totalPrompts = (db.prepare('SELECT COUNT(*) as count FROM prompts').get() as { count: number }).count;
  const totalFeedback = 0; // Add feedback table later

  const activeToday = (db.prepare(
    "SELECT COUNT(DISTINCT user_id) as count FROM prompts WHERE date(created_at) = date('now')"
  ).get() as { count: number }).count;

  const promptsToday = (db.prepare(
    "SELECT COUNT(*) as count FROM prompts WHERE date(created_at) = date('now')"
  ).get() as { count: number }).count;

  const avgPromptsPerUser = totalUsers > 0 ? Math.round((totalPrompts / totalUsers) * 10) / 10 : 0;

  const topGeneratorRow = db.prepare(
    'SELECT type, COUNT(*) as count FROM prompts GROUP BY type ORDER BY count DESC LIMIT 1'
  ).get() as { type: string; count: number } | undefined;

  const topGenerator = topGeneratorRow ? topGeneratorRow.type : 'None';

  return {
    totalUsers,
    totalPrompts,
    totalFeedback,
    activeToday,
    promptsToday,
    avgPromptsPerUser,
    topGenerator,
  };
}

export function getAnalytics(): AnalyticsData {
  const db = getDatabase();

  // Prompts by type
  const typeRows = db.prepare(
    'SELECT type, COUNT(*) as count FROM prompts GROUP BY type ORDER BY count DESC'
  ).all() as { type: string; count: number }[];

  const totalPrompts = typeRows.reduce((sum, row) => sum + row.count, 0);

  const promptsByType: PromptsByType[] = typeRows.map(row => ({
    type: row.type.charAt(0).toUpperCase() + row.type.slice(1),
    count: row.count,
    percentage: totalPrompts > 0 ? Math.round((row.count / totalPrompts) * 100) : 0,
  }));

  if (promptsByType.length === 0) {
    ['Story', 'Image', 'Flyer', 'Logo', 'Video'].forEach(type => {
      if (!promptsByType.find(p => p.type === type)) {
        promptsByType.push({ type, count: 0, percentage: 0 });
      }
    });
  }

  // Top users
  const topUsers = db.prepare(
    `SELECT u.name, u.email, COUNT(p.id) as prompts 
     FROM users u 
     LEFT JOIN prompts p ON u.id = p.user_id 
     GROUP BY u.id 
     ORDER BY prompts DESC 
     LIMIT 10`
  ).all() as TopUser[];

  // Hourly activity (last 24 hours)
  const hourlyActivity: HourlyActivity[] = [];
  for (let hour = 0; hour < 24; hour++) {
    const count = (db.prepare(
      `SELECT COUNT(*) as count FROM prompts 
       WHERE strftime('%H', created_at) = ? 
       AND date(created_at) >= date('now', '-1 day')`
    ).get( String(hour).padStart(2, '0')) as { count: number }).count;
    hourlyActivity.push({ hour, count });
  }

  // Prompts this week
  const promptsThisWeek = (db.prepare(
    "SELECT COUNT(*) as count FROM prompts WHERE created_at >= date('now', '-7 days')"
  ).get() as { count: number }).count;

  // Prompts this month
  const promptsThisMonth = (db.prepare(
    "SELECT COUNT(*) as count FROM prompts WHERE created_at >= date('now', '-30 days')"
  ).get() as { count: number }).count;

  // Average per day
  const daysSinceFirstPrompt = (db.prepare(
    "SELECT julianday('now') - julianday(MIN(created_at)) as days FROM prompts"
  ).get() as { days: number | null }).days;

  const avgPromptsPerDay = daysSinceFirstPrompt && daysSinceFirstPrompt > 0
    ? Math.round((totalPrompts / daysSinceFirstPrompt) * 10) / 10
    : 0;

  // Trend
  const lastWeekCount = (db.prepare(
    "SELECT COUNT(*) as count FROM prompts WHERE created_at >= date('now', '-14 days') AND created_at < date('now', '-7 days')"
  ).get() as { count: number }).count;

  let trend: 'up' | 'down' | 'stable' = 'stable';
  if (promptsThisWeek > lastWeekCount * 1.1) trend = 'up';
  else if (promptsThisWeek < lastWeekCount * 0.9) trend = 'down';

  return {
    promptsByType,
    topUsers,
    hourlyActivity,
    totalPrompts,
    promptsThisWeek,
    promptsThisMonth,
    avgPromptsPerDay,
    trend,
  };
}

export function getAllUsers() {
  const db = getDatabase();
  return db.prepare(
    `SELECT u.id, u.name, u.email, u.created_at as joinedAt,
            COUNT(p.id) as promptsCount,
            MAX(p.created_at) as lastActive
     FROM users u
     LEFT JOIN prompts p ON u.id = p.user_id
     GROUP BY u.id
     ORDER BY u.created_at DESC`
  ).all();
}

export function getAllPrompts(limit = 50, offset = 0) {
  const db = getDatabase();
  return db.prepare(
    `SELECT p.id, p.type, p.prompt, p.created_at, u.name as user, u.email
     FROM prompts p
     LEFT JOIN users u ON p.user_id = u.id
     ORDER BY p.created_at DESC
     LIMIT ? OFFSET ?`
  ).all(limit, offset);
}

export function getPromptCount() {
  const db = getDatabase();
  return (db.prepare('SELECT COUNT(*) as count FROM prompts').get() as { count: number }).count;
}

export function deletePromptById(id: string) {
  const db = getDatabase();
  db.prepare('DELETE FROM prompts WHERE id = ?').run(id);
}

export function deleteUserById(id: string) {
  const db = getDatabase();
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
}

export function getSiteSettings() {
  const db = getDatabase();
  const row = db.prepare("SELECT value FROM settings WHERE key = 'site_config'").get() as { value: string } | undefined;
  if (row) {
    return JSON.parse(row.value);
  }
  return {
    siteName: 'PromptBay',
    maintenanceMode: false,
    maxPromptsPerDay: 50,
    allowAnonymous: true,
    enableFeedback: true,
  };
}

export function updateSiteSettings(settings: any) {
  const db = getDatabase();
  db.prepare(
    "INSERT INTO settings (key, value) VALUES ('site_config', ?) ON CONFLICT(key) DO UPDATE SET value = ?"
  ).run(JSON.stringify(settings), JSON.stringify(settings));
}