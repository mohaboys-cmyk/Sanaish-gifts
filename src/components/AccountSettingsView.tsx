import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  HelpCircle,
  Lock,
  LogOut,
  Moon,
  Send,
  Shield,
  Sun,
  UserCheck,
} from 'lucide-react';
import { formatPrice, getNextTierInfo, GLOBAL_COUNTRIES } from '../data/catalog';
import type { CurrencyCode, SupportTicket, UserProfile } from '../types/sanaish';
import { PWAInstallButton } from './PWAInstallButton';

interface AccountSettingsViewProps {
  isSignedIn: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  darkMode: boolean;
  currency: CurrencyCode;
  tickets: SupportTicket[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (updates: {
    displayName: string;
    phone: string;
    shippingAddress: string;
    city: string;
    country: string;
    postalCode: string;
    darkMode: boolean;
    pushNotificationsEnabled: boolean;
    preferredCurrency: CurrencyCode;
  }) => Promise<void>;
  onToggleDarkMode: () => void;
  onCurrencyChange: (c: CurrencyCode) => void;
  onRequestPushPermission: () => Promise<boolean>;
  onSubmitSupportTicket: (subject: string, message: string) => Promise<void>;
  onOpenAdmin: () => void;
}

export function AccountSettingsView({
  isSignedIn,
  isAdmin,
  userProfile,
  darkMode,
  currency,
  tickets,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onToggleDarkMode,
  onCurrencyChange,
  onRequestPushPermission,
  onSubmitSupportTicket,
  onOpenAdmin,
}: AccountSettingsViewProps) {
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [shippingAddress, setShippingAddress] = useState(userProfile?.shippingAddress || '');
  const [city, setCity] = useState(userProfile?.city || '');
  const [country, setCountry] = useState(userProfile?.country || GLOBAL_COUNTRIES[0].name);
  const [postalCode, setPostalCode] = useState(userProfile?.postalCode || '');
  const [pushEnabled, setPushEnabled] = useState(userProfile?.pushNotificationsEnabled ?? true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState('');

  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [sendingTicket, setSendingTicket] = useState(false);
  const [ticketNotice, setTicketNotice] = useState('');

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhone(userProfile.phone || '');
      setShippingAddress(userProfile.shippingAddress || '');
      setCity(userProfile.city || '');
      setCountry(userProfile.country || GLOBAL_COUNTRIES[0].name);
      setPostalCode(userProfile.postalCode || '');
      setPushEnabled(userProfile.pushNotificationsEnabled ?? true);
    }
  }, [userProfile]);

  const points = userProfile?.loyaltyPoints || 0;
  const tier = userProfile?.loyaltyTier || 'Bronze';
  const tierInfo = getNextTierInfo(points);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatus('');
    setSavingProfile(true);
    try {
      await onSaveProfile({
        displayName: displayName.trim() || 'Sanaish gifts Member',
        phone: phone.trim(),
        shippingAddress: shippingAddress.trim(),
        city: city.trim(),
        country,
        postalCode: postalCode.trim(),
        darkMode,
        pushNotificationsEnabled: pushEnabled,
        preferredCurrency: currency,
      });
      setProfileStatus('Account details saved securely.');
    } catch (err) {
      setProfileStatus(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTogglePush = async () => {
    const next = !pushEnabled;
    if (next) {
      await onRequestPushPermission();
    }
    setPushEnabled(next);
    if (isSignedIn && userProfile) {
      await onSaveProfile({
        displayName: displayName.trim() || userProfile.displayName,
        phone: phone.trim(),
        shippingAddress: shippingAddress.trim(),
        city: city.trim(),
        country,
        postalCode: postalCode.trim(),
        darkMode,
        pushNotificationsEnabled: next,
        preferredCurrency: currency,
      });
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketNotice('');
    if (!isSignedIn) {
      await onSignIn();
      return;
    }
    if (ticketSubject.trim().length < 3 || ticketMessage.trim().length < 5) {
      setTicketNotice('Please provide a subject and message for support.');
      return;
    }
    setSendingTicket(true);
    try {
      await onSubmitSupportTicket(ticketSubject.trim(), ticketMessage.trim());
      setTicketSubject('');
      setTicketMessage('');
      setTicketNotice('Support ticket sent. Responses appear below in real time.');
    } catch (err) {
      setTicketNotice(err instanceof Error ? err.message : 'Unable to submit ticket.');
    } finally {
      setSendingTicket(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 pb-24 md:pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-black dark:text-white">
            Account, Loyalty &amp; Settings
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Manage registration privacy, Sanaish gifts loyalty points, dark/light contrast, and delivery support.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PWAInstallButton />
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="min-h-[44px] px-4 rounded-xl border border-black dark:border-white text-black dark:text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              <Shield className="w-4 h-4 text-pink-600 dark:text-pink-400" />
              <span>Store Admin Console</span>
            </button>
          )}
          {isSignedIn ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="min-h-[44px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-black dark:text-white inline-flex items-center gap-1.5 hover:border-red-500 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="min-h-[44px] px-5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-1.5 hover:bg-pink-600 hover:text-white transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>Register / Sign In with Google</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          {/* Loyalty Reward Card */}
          <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-black dark:text-white">
                <Award className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                <h2 className="font-display text-lg font-semibold">Sanaish gifts Loyalty</h2>
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide text-pink-600 dark:text-pink-400">
                {tier} Tier
              </span>
            </div>

            <div>
              <p className="font-mono-tabular text-3xl font-semibold text-black dark:text-white">
                {points.toLocaleString()} <span className="text-sm font-normal text-neutral-500">pts</span>
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                Earn 10 points per {formatPrice(1, currency)} spent · Redeem 100 pts = {formatPrice(1, currency)} at checkout
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                <div
                  className="h-full bg-pink-600 dark:bg-pink-400 rounded-full transition-all"
                  style={{ width: `${tierInfo.progress}%` }}
                />
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                {tierInfo.nextTier
                  ? `${tierInfo.remaining.toLocaleString()} pts to ${tierInfo.nextTier} status`
                  : 'Highest Platinum status unlocked'}
              </p>
            </div>
          </section>

          {/* App Settings */}
          <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-black space-y-4">
            <h2 className="font-display text-lg font-semibold text-black dark:text-white">
              App Settings
            </h2>

            <div className="flex items-center justify-between gap-4 py-2 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-2.5">
                {darkMode ? (
                  <Moon className="w-4 h-4 text-pink-400" />
                ) : (
                  <Sun className="w-4 h-4 text-red-500" />
                )}
                <div>
                  <p className="text-sm font-medium text-black dark:text-white">
                    Dark Contrast Mode
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Black &amp; white palette with pink &amp; red accents
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-pressed={darkMode}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium border transition-colors ${
                  darkMode
                    ? 'bg-white text-black border-white'
                    : 'bg-black text-white border-black'
                }`}
              >
                {darkMode ? 'Black' : 'White'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-2 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-pink-600 dark:text-pink-400" />
                <div>
                  <p className="text-sm font-medium text-black dark:text-white">
                    Push Gift &amp; Delivery Alerts
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Order tracking, gift quotes &amp; seasonal offers
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleTogglePush()}
                aria-pressed={pushEnabled}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium border transition-colors ${
                  pushEnabled
                    ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                    : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700'
                }`}
              >
                {pushEnabled ? 'Enabled' : 'Paused'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <label
                htmlFor="settings-currency"
                className="text-sm font-medium text-black dark:text-white"
              >
                Display Currency
              </label>
              <select
                id="settings-currency"
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
              >
                <option value="NGN">NGN (₦)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="AED">AED</option>
              </select>
            </div>
          </section>
        </div>

        {/* Right 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-black dark:text-white">
                <UserCheck className="w-5 h-5 text-black dark:text-white" />
                <h2 className="font-display text-lg font-semibold">
                  Customer Profile &amp; Default Delivery Address
                </h2>
              </div>
              {isSignedIn && userProfile?.email && (
                <span className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                  {userProfile.email}
                </span>
              )}
            </div>

            {!isSignedIn ? (
              <div className="py-6 space-y-3">
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  Register or sign in securely with Google Authentication to protect your delivery data, view official purchase receipts, and manage custom gift requests.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="min-h-[44px] px-5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:bg-pink-600 hover:text-white transition-colors"
                >
                  Continue with Google
                </button>
              </div>
            ) : (
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300 block mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300 block mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300 block mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    maxLength={250}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Street, building, apartment"
                    className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300 block mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300 block mb-1">
                      Country
                    </label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                    >
                      {GLOBAL_COUNTRIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300 block mb-1">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      maxLength={24}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                    />
                  </div>
                </div>

                {profileStatus && (
                  <p className="text-xs font-medium text-pink-600 dark:text-pink-400">{profileStatus}</p>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="min-h-[44px] px-5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white disabled:opacity-40 transition-colors"
                >
                  {savingProfile ? 'Saving...' : 'Save Account Details'}
                </button>
              </form>
            )}
          </section>

          <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black space-y-4">
            <div className="flex items-center gap-2 text-black dark:text-white">
              <HelpCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              <h2 className="font-display text-lg font-semibold">
                Gifting Concierge &amp; Delivery Support
              </h2>
            </div>

            <form onSubmit={handleSupportSubmit} className="space-y-3">
              <input
                type="text"
                required
                maxLength={140}
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="Subject (e.g., Delivery schedule, Gift wrap inquiry, Receipt copy)"
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
              />
              <textarea
                required
                rows={3}
                maxLength={1000}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="Describe how our Sanaish gifts team can assist..."
                className="w-full p-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white resize-none"
              />
              {ticketNotice && (
                <p className="text-xs font-medium text-pink-600 dark:text-pink-400">{ticketNotice}</p>
              )}
              <button
                type="submit"
                disabled={sendingTicket}
                className="min-h-[44px] px-5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-2 hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isSignedIn
                    ? sendingTicket
                      ? 'Sending...'
                      : 'Send Support Request'
                    : 'Sign In to Contact Support'}
                </span>
              </button>
            </form>

            {tickets.length > 0 && (
              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
                <h3 className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Your Support History
                </h3>
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-black dark:text-white">
                        {t.subject}
                      </span>
                      <span className="font-semibold uppercase text-pink-600 dark:text-pink-400">
                        {t.status}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300">{t.message}</p>
                    {t.adminReply && (
                      <p className="text-xs text-black dark:text-white pt-1 border-t border-neutral-200 dark:border-neutral-800">
                        Support Reply: {t.adminReply}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
