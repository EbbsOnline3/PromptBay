import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Bell, Shield, Palette, Moon, Sun, Monitor, Trash2, Save, AlertTriangle, Eye, EyeOff, Mail, Lock, ArrowLeft, Download, Upload, Database
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/ui/Toast';
import { useLocalStorage } from '../hooks/UseLocalStorage';
import { useAppearance } from '../contexts/AppearanceContext';
import { useNotifications } from '../contexts/NotificationContext';
import { useSearchParams } from 'react-router-dom';
import { deleteAccountAPI, updatePasswordAPI } from '../services/api.js';


type SettingsTab = 'account' | 'notifications' | 'privacy' | 'appearance' | 'data';

interface SettingsTabs {
  key: SettingsTab;
  label: string;
  icon: React.FC<{ className?: string }>;
  description: string;
}

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab') as SettingsTab | null;
  const isValidTab = tabFromUrl && ['account', 'notifications', 'privacy', 'appearance', 'data'].includes(tabFromUrl);
  const [activeTab, setActiveTab] = useState<SettingsTab>(isValidTab ? tabFromUrl : 'account');
  const { user, signOut, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Account form state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletePassword, setDeletePassword] = useState('');

  // Notification state
  const {
  emailPrompts, emailUpdates, browserPush, soundEffects, weeklyDigest,
    setEmailPrompts, setEmailUpdates, setBrowserPush, setSoundEffects, setWeeklyDigest,
  } = useNotifications();

  // Privacy state
  const [privacy, setPrivacy] = useLocalStorage('settings-privacy', {
    shareUsageData: true,
    storeHistory: true,
    publicProfile: false,
    showOnlineStatus: true,
  });

  // Appearance state
  const { fontSize, reducedMotion, highContrast, setFontSize, setReducedMotion, setHighContrast } = useAppearance();

  const tabs: SettingsTabs[] = [
    { key: 'account', label: 'Account', icon: User, description: 'Manage your personal information and security' },
    { key: 'notifications', label: 'Notifications', icon: Bell, description: 'Control how and when you receive alerts' },
    { key: 'privacy', label: 'Privacy', icon: Shield, description: 'Manage your data and privacy preferences' },
    { key: 'appearance', label: 'Appearance', icon: Palette, description: 'Customize how PromptBay looks and feels' },
    { key: 'data', label: 'Data', icon: Database, description: 'Export, import, or delete your data' },
  ];

  const handleTabChange = (tab: SettingsTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleSaveAccount = async () => {
    setSaving(true);
    try {
      if (newPassword && newPassword !== confirmNewPassword) throw new Error('New passwords do not match.');
      if (newPassword && (newPassword.length < 8 || newPassword.length > 128)) throw new Error('New password must be 8 to 128 characters.');
      if (newPassword && !currentPassword) throw new Error('Enter your current password to change it.');
      if (!currentPassword) throw new Error('Enter your current password to save account changes.');
      await updateProfile(name, email, currentPassword);
      if (newPassword) await updatePasswordAPI(currentPassword, newPassword);
      setCurrentPassword(''); setNewPassword(''); setConfirmNewPassword('');
      addToast('success', 'Account settings saved successfully.');
    } catch (error) { addToast('error', error instanceof Error ? error.message : 'Could not save account settings.'); }
    finally { setSaving(false); }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      addToast('warning', 'Please type DELETE to confirm account deletion.');
      return;
    }
    if (!deletePassword) { addToast('warning', 'Enter your password to confirm account deletion.'); return; }

    try {
      await deleteAccountAPI(deletePassword);
      if (user) {
      const keysToRemove = [
        `user-${user.id}-prompt-history`,
        `user-${user.id}-bible-characters`,
        `user-${user.id}-bible-locations`,
        `user-${user.id}-bible-props`,
        `user-${user.id}-video-projects`,
        `user-${user.id}-settings-notifications`,
        `user-${user.id}-settings-privacy`,
        `user-${user.id}-settings-font-size`,
        `user-${user.id}-settings-reduced-motion`,
        `user-${user.id}-settings-high-contrast`,
      ];
      keysToRemove.forEach(key => localStorage.removeItem(key));

      }
      signOut(); addToast('info', 'Your account has been deleted.'); navigate('/');
    } catch (error) { addToast('error', error instanceof Error ? error.message : 'Account deletion failed.'); }
  };

  const handleExportAllData = () => {
    if (!user) return;

    const allData: Record<string, any> = {};

    const keysToExport = [
      'prompt-history',
      'bible-characters',
      'bible-locations',
      'bible-props',
      'video-projects',
    ];

    keysToExport.forEach(key => {
      const data = localStorage.getItem(`user-${user.id}-${key}`);
      if (data) {
        allData[key] = JSON.parse(data);
      }
    });

    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `promptbay-data-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    addToast('success', 'All your data has been exported.');
  };

  const handleClearAllData = () => {
    if (!user) return;

    const keysToRemove = [
      `user-${user.id}-prompt-history`,
      `user-${user.id}-bible-characters`,
      `user-${user.id}-bible-locations`,
      `user-${user.id}-bible-props`,
      `user-${user.id}-video-projects`,
    ];

    keysToRemove.forEach(key => localStorage.removeItem(key));
    addToast('info', 'All your data has been cleared. This cannot be undone.');
  };

  const inputClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200";
  const labelClass = "block text-sm font-medium mb-2";
  const toggleClass = "relative inline-flex h-6 w-11 items-center rounded-full transition-colors";

  const renderToggle = (enabled: boolean, onChange: (val: boolean) => void) => (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`${toggleClass} ${enabled ? 'bg-primary' : 'bg-border'}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-4"
        >
          <ArrowLeft size={14} />
          Back to PromptBay
        </Link>
        <h2 className="text-2xl sm:text-3xl font-bold">Settings</h2>
        <p className="text-muted-foreground mt-1">Manage your account, preferences, and data</p>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <nav className="space-y-1 sticky top-24">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`w-full flex items-start gap-3 p-3 rounded-lg text-left transition-all ${
                  activeTab === tab.key
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-surface'
                }`}
              >
                <tab.icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium">{tab.label}</p>
                  <p className="text-[11px] opacity-70 hidden md:block">{tab.description}</p>
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="md:col-span-3">
          <AnimatePresence mode="wait">
            {/* ==================== ACCOUNT ==================== */}
            {activeTab === 'account' && (
              <motion.div
                key="account"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Profile */}
                <div className="p-6 bg-surface border border-border rounded-xl">
                  <h3 className="font-bold text-lg mb-1">Profile Information</h3>
                  <p className="text-sm text-muted-foreground mb-4">Update your name and email address</p>
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                          className={`${inputClass} pl-10`}
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder="Your name"
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                          className={`${inputClass} pl-10`}
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Change Password */}
                <div className="p-6 bg-surface border border-border rounded-xl">
                  <h3 className="font-bold text-lg mb-1">Change Password</h3>
                  <p className="text-sm text-muted-foreground mb-4">Update your password to keep your account secure</p>
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Current Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                          type={showCurrentPassword ? 'text' : 'password'}
                          className={`${inputClass} pl-10 pr-10`}
                          value={currentPassword}
                          onChange={e => setCurrentPassword(e.target.value)}
                          placeholder="Enter current password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        >
                          {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>New Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            className={`${inputClass} pl-10 pr-10`}
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            placeholder="8 to 128 characters"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                          >
                            {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Confirm New Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            className={`${inputClass} pl-10`}
                            value={confirmNewPassword}
                            onChange={e => setConfirmNewPassword(e.target.value)}
                            placeholder="Repeat new password"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveAccount}
                    disabled={saving}
                    className="px-6 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition flex items-center gap-2 disabled:opacity-50"
                  >
                    {saving ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    Save Changes
                  </button>
                </div>

                {/* Danger Zone */}
                <div className="p-6 border border-red-500/30 rounded-xl bg-red-500/5">
                  <h3 className="font-bold text-lg text-red-500 mb-1">Danger Zone</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                  {!deleteConfirm ? (
                    <button
                      onClick={() => setDeleteConfirm(true)}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition flex items-center gap-2"
                    >
                      <Trash2 size={16} />
                      Delete Account
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-red-500">
                        <AlertTriangle size={16} />
                        Confirm with your password and type <strong>DELETE</strong>
                      </div>
                      <input type="password" className={inputClass} value={deletePassword} onChange={e => setDeletePassword(e.target.value)} placeholder="Your current password" />
                      <div className="flex gap-2">
                        <input
                          className={inputClass}
                          value={deleteConfirmText}
                          onChange={e => setDeleteConfirmText(e.target.value)}
                          placeholder="Type DELETE"
                        />
                        <button
                          onClick={handleDeleteAccount}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition flex-shrink-0"
                        >
                          Confirm Delete
                        </button>
                        <button
                          onClick={() => { setDeleteConfirm(false); setDeleteConfirmText(''); }}
                          className="px-4 py-2 bg-surface border border-border rounded-lg text-sm hover:bg-border transition flex-shrink-0"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ==================== NOTIFICATIONS ==================== */}
            {activeTab === 'notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-6 bg-surface border border-border rounded-xl space-y-6"
              >
                <div className="p-6 bg-surface border border-border rounded-xl space-y-6">
                  <div>
                    <h3 className="font-bold text-lg mb-1">Notification Preferences</h3>
                    <p className="text-sm text-muted-foreground">Choose what notifications you receive</p>
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <div>
                      <p className="text-sm font-medium">Email notifications for generated prompts</p>
                      <p className="text-xs text-muted-foreground">Receive an email when a prompt is generated</p>
                    </div>
                    {renderToggle(emailPrompts, setEmailPrompts)}
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <div>
                      <p className="text-sm font-medium">Product updates and tips</p>
                      <p className="text-xs text-muted-foreground">Occasional emails about new features and prompt tips</p>
                    </div>
                    {renderToggle(emailUpdates, setEmailUpdates)}
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <div>
                      <p className="text-sm font-medium">Browser push notifications</p>
                      <p className="text-xs text-muted-foreground">Get notified even when you are not on PromptBay</p>
                    </div>
                    {renderToggle(browserPush, setBrowserPush)}
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <div>
                      <p className="text-sm font-medium">Sound effects</p>
                      <p className="text-xs text-muted-foreground">Play a sound when prompts are generated or copied</p>
                    </div>
                    {renderToggle(soundEffects, setSoundEffects)}
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium">Weekly digest</p>
                      <p className="text-xs text-muted-foreground">A summary of your prompt activity every week</p>
                    </div>
                    {renderToggle(weeklyDigest, setWeeklyDigest)}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ==================== PRIVACY ==================== */}
            {activeTab === 'privacy' && (
              <motion.div
                key="privacy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-6 bg-surface border border-border rounded-xl space-y-6"
              >
                <div>
                  <h3 className="font-bold text-lg mb-1">Privacy Settings</h3>
                  <p className="text-sm text-muted-foreground">Control how your data is used and shared</p>
                </div>

                {[
                  { label: 'Share anonymous usage data', description: 'Help us improve PromptBay by sharing anonymized usage statistics', key: 'shareUsageData' as const },
                  { label: 'Store prompt history', description: 'Save your generated prompts for future reference', key: 'storeHistory' as const },
                  { label: 'Public profile', description: 'Allow other PromptBay users to see your profile', key: 'publicProfile' as const },
                  { label: 'Show online status', description: 'Display when you are active on PromptBay', key: 'showOnlineStatus' as const },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    {renderToggle(privacy[item.key], (val) =>
                      setPrivacy(prev => ({ ...prev, [item.key]: val }))
                    )}
                  </div>
                ))}
              </motion.div>
            )}

            {/* ==================== APPEARANCE ==================== */}
            {activeTab === 'appearance' && (
              <motion.div
                key="appearance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Theme */}
                <div className="p-6 bg-surface border border-border rounded-xl">
                  <h3 className="font-bold text-lg mb-1">Theme</h3>
                  <p className="text-sm text-muted-foreground mb-4">Choose your preferred color scheme</p>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Light', icon: Sun, value: 'light' as const },
                      { label: 'Dark', icon: Moon, value: 'dark' as const },
                      { label: 'System', icon: Monitor, value: 'system' as const },
                    ].map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          if (opt.value === 'system') {
                            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                            if ((prefersDark && theme !== 'dark') || (!prefersDark && theme !== 'light')) {
                              toggleTheme();
                            }
                          } else if ((opt.value === 'dark' && theme !== 'dark') || (opt.value === 'light' && theme !== 'light')) {
                            toggleTheme();
                          }
                        }}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                          (opt.value === 'system' || (opt.value === 'dark' && theme === 'dark') || (opt.value === 'light' && theme === 'light'))
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-border hover:border-primary/30'
                        }`}
                      >
                        <opt.icon className="w-6 h-6" />
                        <span className="text-sm font-medium">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size */}
                <div className="p-6 bg-surface border border-border rounded-xl">
                  <h3 className="font-bold text-lg mb-1">Font Size</h3>
                  <p className="text-sm text-muted-foreground mb-4">Adjust the text size across the app</p>
                  <div className="flex items-center gap-4">
                    {(['small', 'medium', 'large'] as const).map(size => (
                      <button
                        key={size}
                        onClick={() => setFontSize(size)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          fontSize === size
                            ? 'bg-primary text-white'
                            : 'bg-surface border border-border hover:border-primary/30'
                        }`}
                      >
                        {size.charAt(0).toUpperCase() + size.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accessibility */}
                <div className="p-6 bg-surface border border-border rounded-xl space-y-4">
                  <div>
                    <h3 className="font-bold text-lg mb-1">Accessibility</h3>
                    <p className="text-sm text-muted-foreground">Additional display options</p>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium">Reduced motion</p>
                      <p className="text-xs text-muted-foreground">Minimize animations throughout the app</p>
                    </div>
                    {renderToggle(reducedMotion, setReducedMotion)}
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium">High contrast</p>
                      <p className="text-xs text-muted-foreground">Increase contrast for better readability</p>
                    </div>
                    {renderToggle(highContrast, setHighContrast)}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ==================== DATA ==================== */}
            {activeTab === 'data' && (
              <motion.div
                key="data"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Export */}
                <div className="p-6 bg-surface border border-border rounded-xl">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Download size={20} className="text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-1">Export All Data</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Download a complete copy of your prompts, bible entries, and projects in JSON format.
                      </p>
                      <button
                        onClick={handleExportAllData}
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition flex items-center gap-2"
                      >
                        <Download size={16} />
                        Export My Data
                      </button>
                    </div>
                  </div>
                </div>

                {/* Import */}
                <div className="p-6 bg-surface border border-border rounded-xl">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center flex-shrink-0">
                      <Upload size={20} className="text-green-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-1">Import Data</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Restore previously exported data. This will merge with your existing data.
                      </p>
                      <label className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg text-sm font-medium hover:border-primary/50 transition cursor-pointer">
                        <Upload size={16} />
                        Import JSON File
                        <input
                          type="file"
                          accept=".json"
                          className="hidden"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file && user) {
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                try {
                                  const data = JSON.parse(ev.target?.result as string);
                                  Object.entries(data).forEach(([key, value]) => {
                                    localStorage.setItem(`user-${user.id}-${key}`, JSON.stringify(value));
                                  });
                                  addToast('success', 'Data imported successfully!');
                                } catch {
                                  addToast('error', 'Invalid JSON file.');
                                }
                              };
                              reader.readAsText(file);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Clear Data */}
                <div className="p-6 border border-red-500/30 rounded-xl bg-red-500/5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
                      <Trash2 size={20} className="text-red-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-red-500 mb-1">Clear All Data</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Delete all your prompts, bible entries, and projects. Your account will remain active. This cannot be undone.
                      </p>
                      <button
                        onClick={handleClearAllData}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition flex items-center gap-2"
                      >
                        <Trash2 size={16} />
                        Clear All My Data
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
