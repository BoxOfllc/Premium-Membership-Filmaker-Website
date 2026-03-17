import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, ShoppingBag, Film, Lock } from 'lucide-react';
import { Textarea } from "@/components/ui/textarea";
import InviteUserPanel from '../components/admin/InviteUserPanel';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);


  // WHAT: Master list of every SiteSettings key this admin page can read and write.
  // WHY: Each entry must declare is_public so the save logic can set it correctly on the
  //      SiteSettings record. Public-facing content (title, synopsis, social links) must be
  //      is_public: true so unauthenticated visitors can read them. Operational config and
  //      PII (filmmaker_email, API environment, Shopify internals) must be is_public: false.
  //      This is the authoritative source of truth for which keys are public vs. private.
  const settingsConfig = [
    // ── Film Identity (public-facing — visitors read these) ──────────────────
    { key: 'film_title',           label: 'Film Title',           description: 'The film\'s full title — shown in the hero and throughout the site', placeholder: 'My Film Title', is_public: true, group: 'film' },
    { key: 'film_tagline',         label: 'Film Tagline',         description: 'One-line tagline shown below the title in the hero section', placeholder: 'A story about...', is_public: true, group: 'film' },
    { key: 'film_director',        label: 'Director',             description: 'Director\'s name shown in hero credits', placeholder: 'Jane Smith', is_public: true, group: 'film' },
    { key: 'film_stars',           label: 'Stars / Cast',         description: 'Lead cast names shown in hero credits (comma-separated)', placeholder: 'Actor One, Actor Two', is_public: true, group: 'film' },
    { key: 'film_genres',          label: 'Genres',               description: 'Genre tags shown in the hero section (comma-separated)', placeholder: 'Drama, Thriller', is_public: true, group: 'film' },
    { key: 'film_synopsis_short',  label: 'Short Synopsis',       description: 'One to two sentences — displayed as the large pull quote on the homepage', placeholder: 'A brief, compelling description...', is_public: true, group: 'film' },
    { key: 'film_synopsis_long',   label: 'Full Synopsis',        description: 'Longer synopsis paragraph shown below the short synopsis', placeholder: 'The full story...', is_public: true, group: 'film', type: 'textarea' },
    { key: 'film_quote',           label: 'Featured Quote',       description: 'Optional pull quote shown at the bottom of the synopsis section', placeholder: '"A must-see film." — Review', is_public: true, group: 'film' },

    // ── Filmmaker Contact (private — never exposed to public) ────────────────
    { key: 'filmmaker_email',      label: 'Filmmaker Email',      description: '⚠️ PRIVATE — filmmaker\'s contact email. Never shown publicly. Used for report sharing and notifications.', placeholder: 'filmmaker@example.com', is_public: false, group: 'film' },

    // ── Operational Config (private — admin/backend use only) ────────────────
    { key: 'bloxoffice_environment', label: 'BLOXoffice Environment', description: '⚠️ PRIVATE — Toggle between Test and Live mode. Always start in test mode for new deployments.', type: 'select', options: ['test', 'live'], is_public: false },
    { key: 'bug_report_enabled',   label: 'Bug Report Button',    description: 'Show the bug report button on public pages. Enable only after the site is stable.', type: 'toggle', is_public: true },

    // ── Public Links (public-facing) ─────────────────────────────────────────
    { key: 'hero_image_url',       label: 'Hero Image URL',       description: 'Main background image for homepage (upload via Admin → Media first)', placeholder: 'https://...', is_public: true },
    { key: 'bloxoffice_url',       label: 'BLOXoffice URL',       description: 'Link to your film on BLOXoffice', placeholder: 'https://bloxoffice.net/MovieDetails?movie=...', is_public: true },
    { key: 'imdb_url',             label: 'IMDb URL',             description: 'Link to your IMDb page', placeholder: 'https://www.imdb.com/title/...', is_public: true },
    { key: 'instagram_url',        label: 'Instagram URL',        description: 'Your film\'s Instagram profile', placeholder: 'https://instagram.com/...', is_public: true },
    { key: 'twitter_url',          label: 'Twitter/X URL',        description: 'Your film\'s Twitter/X profile', placeholder: 'https://twitter.com/...', is_public: true },
    { key: 'facebook_url',         label: 'Facebook URL',         description: 'Your film\'s Facebook page', placeholder: 'https://facebook.com/...', is_public: true },
    { key: 'youtube_url',          label: 'YouTube URL',          description: 'Your film\'s YouTube channel', placeholder: 'https://youtube.com/...', is_public: true },

    // ── Shopify Integration (private — operational/internal) ─────────────────
    { key: 'shopify_enabled',              label: 'Use Shopify for Merchandise',      description: 'When enabled, merchandise sales will use your Shopify store instead of direct Stripe checkout.', type: 'toggle', is_public: false },
    { key: 'shopify_store_domain',         label: 'Shopify Store Domain',             description: 'Your Shopify store domain (e.g., my-store.myshopify.com)', placeholder: 'my-store.myshopify.com', is_public: false, group: 'shopify' },
    { key: 'shopify_storefront_url',       label: 'Shopify Storefront URL',           description: 'Public URL where customers can browse your Shopify store', placeholder: 'https://my-store.com', is_public: false, group: 'shopify' },
    { key: 'bloxoffice_shopify_webhook_url', label: 'BLOXoffice Webhook URL (Shopify)', description: 'The BLOXoffice endpoint that receives Shopify webhooks for analytics tracking. Provided by BLOXoffice.', placeholder: 'https://bloxoffice.net/functions/receiveShopifyWebhook', is_public: false, group: 'shopify' }
  ];

  useEffect(() => {
    checkAuth();
    loadSettings();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        await base44.auth.redirectToLogin(window.location.href);
      }
    } catch (error) {
      await base44.auth.redirectToLogin(window.location.href);
    }
  };

  const loadSettings = async () => {
    try {
      const data = await base44.entities.SiteSettings.list();
      const settingsMap = {};
      data.forEach(s => {
        settingsMap[s.setting_key] = s.value;
      });
      setSettings(settingsMap);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const existingSettings = await base44.entities.SiteSettings.list();
      
      // WHAT: Save every setting that has a value, and always set is_public correctly
      // WHY: is_public controls whether unauthenticated public visitors can read this record.
      //      Without it, new records default to falsy/undefined and the RLS rule blocks
      //      public reads — meaning visitors see generic placeholder text instead of film content.
      //      We always update is_public even on existing records to repair any records that
      //      were saved before this fix was applied.
      for (const config of settingsConfig) {
        const value = settings[config.key] || '';
        // WHAT: Determine the is_public flag from the config definition
        // WHY: True for public-facing content (title, synopsis, social links),
        //      false for PII and operational config (filmmaker_email, environment, Shopify keys)
        const isPublic = config.is_public === true;
        const existing = existingSettings.find(s => s.setting_key === config.key);

        if (existing) {
          // WHAT: Always update is_public in addition to value — this repairs legacy records
          // WHY: Records created before this fix may have incorrect is_public values
          if (existing.value !== value || existing.is_public !== isPublic) {
            await base44.entities.SiteSettings.update(existing.id, { value, is_public: isPublic });
          }
        } else if (value) {
          await base44.entities.SiteSettings.create({
            setting_key: config.key,
            value: value,
            description: config.description,
            is_public: isPublic, // WHAT: Always set on create — critical for RLS to work correctly
          });
        }
      }

      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <Link to="/AdminDashboard">
              <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-light text-white">Site Settings</h1>
              <p className="text-zinc-500 text-sm mt-1">Configure your website</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {isLoading ? (
          <div className="text-center text-zinc-500 py-12">Loading...</div>
        ) : (
          <form onSubmit={handleSave}>

            {/* ── Film Identity Section ── */}
            <Card className="bg-zinc-900 border-zinc-800 mb-6">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Film className="w-5 h-5 text-red-400" />
                  <CardTitle className="text-white font-light">Film Identity</CardTitle>
                </div>
                <p className="text-xs text-zinc-500 mt-1">
                  Public-facing content — these values are readable by all site visitors.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {settingsConfig.filter(c => c.group === 'film' && c.key !== 'filmmaker_email').map((config) => (
                  <div key={config.key}>
                    <Label htmlFor={config.key} className="text-zinc-400">{config.label}</Label>
                    <p className="text-xs text-zinc-600 mb-2">{config.description}</p>
                    {config.type === 'textarea' ? (
                      <Textarea
                        id={config.key}
                        value={settings[config.key] || ''}
                        onChange={(e) => handleChange(config.key, e.target.value)}
                        placeholder={config.placeholder}
                        className="bg-zinc-800 border-zinc-700 text-white resize-none"
                        rows={4}
                      />
                    ) : (
                      <Input
                        id={config.key}
                        value={settings[config.key] || ''}
                        onChange={(e) => handleChange(config.key, e.target.value)}
                        placeholder={config.placeholder}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    )}
                  </div>
                ))}
                {/* Filmmaker email — shown separately with a privacy warning */}
                <div className="pt-4 border-t border-zinc-700">
                  <div className="flex items-center gap-2 mb-1">
                    <Lock className="w-4 h-4 text-yellow-500" />
                    <Label htmlFor="filmmaker_email" className="text-zinc-400">Filmmaker Email</Label>
                    <Badge className="bg-yellow-500/10 text-yellow-300 border-yellow-500/20 text-xs">Private</Badge>
                  </div>
                  <p className="text-xs text-zinc-600 mb-2">Never shown publicly. Used for report sharing and internal notifications only.</p>
                  <Input
                    id="filmmaker_email"
                    value={settings['filmmaker_email'] || ''}
                    onChange={(e) => handleChange('filmmaker_email', e.target.value)}
                    placeholder="filmmaker@example.com"
                    className="bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Website Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {settingsConfig.filter(c => !c.group).map((config) => (
                  <div key={config.key}>
                    <Label htmlFor={config.key} className="text-zinc-400">
                      {config.label}
                    </Label>
                    <p className="text-xs text-zinc-600 mb-2">{config.description}</p>
                    
                    {config.type === 'select' ? (
                      <Select
                        value={settings[config.key] || 'test'}
                        onValueChange={(value) => handleChange(config.key, value)}
                      >
                        <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {config.options.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option === 'test' ? '🧪 Test Mode' : '🚀 Live Mode'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : config.type === 'toggle' ? (
                      <div className="flex items-center gap-3 pt-1">
                        <Switch
                          id={config.key}
                          checked={settings[config.key] === 'true'}
                          onCheckedChange={(checked) => handleChange(config.key, checked ? 'true' : 'false')}
                        />
                        <span className="text-sm text-zinc-400">
                          {settings[config.key] === 'true' ? 'Enabled — using Shopify' : 'Disabled — using Stripe'}
                        </span>
                      </div>
                    ) : (
                      <Input
                        id={config.key}
                        value={settings[config.key] || ''}
                        onChange={(e) => handleChange(config.key, e.target.value)}
                        placeholder={config.placeholder}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    )}
                  </div>
                ))}

                {/* Shopify Integration Section */}
                <div className="pt-6 border-t border-zinc-700">
                  <div className="flex items-center gap-3 mb-4">
                    <ShoppingBag className="w-5 h-5 text-green-400" />
                    <h3 className="text-white font-medium">Shopify Integration</h3>
                    <Badge className={settings.shopify_enabled === 'true' ? 'bg-green-500/20 text-green-300 border-green-500/30' : 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30'}>
                      {settings.shopify_enabled === 'true' ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-500 mb-4">
                    Configure your Shopify store for merchandise sales. When enabled, physical product purchases will redirect to your Shopify store. 
                    The SHOPIFY_WEBHOOK_SECRET must be set in environment secrets to verify incoming webhooks.
                  </p>
                  
                  <div className="bg-zinc-800/50 rounded-lg p-4 mb-4">
                    <p className="text-xs text-zinc-400 mb-2 font-medium">Webhook Setup Instructions:</p>
                    <ol className="text-xs text-zinc-500 space-y-1 list-decimal list-inside">
                      <li>Go to your Shopify Admin → Settings → Notifications → Webhooks</li>
                      <li>Add webhooks for: <span className="text-zinc-300">orders/create</span>, <span className="text-zinc-300">orders/fulfilled</span>, <span className="text-zinc-300">orders/refunded</span></li>
                      <li>Set the webhook URL to your app's receiveShopifyWebhook endpoint</li>
                      <li>Copy the Signing Secret and set it as SHOPIFY_WEBHOOK_SECRET in your environment</li>
                      <li>Tag your Shopify products with the BLOXoffice movie ID for analytics attribution</li>
                    </ol>
                  </div>

                  {settingsConfig.filter(c => c.group === 'shopify').map((config) => (
                    <div key={config.key} className="mb-4">
                      <Label htmlFor={config.key} className="text-zinc-400">
                        {config.label}
                      </Label>
                      <p className="text-xs text-zinc-600 mb-2">{config.description}</p>
                      <Input
                        id={config.key}
                        value={settings[config.key] || ''}
                        onChange={(e) => handleChange(config.key, e.target.value)}
                        placeholder={config.placeholder}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                  ))}
                </div>

                <div className="pt-6 flex justify-end gap-3">
                  <Link to="/AdminDashboard">
                    <Button type="button" variant="outline" className="border-zinc-700 text-zinc-300">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit" disabled={isSaving} className="bg-red-600 hover:bg-red-700">
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Settings
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Access Management — Invite filmmakers and collaborators */}
            <div className="mt-6">
              <InviteUserPanel />
            </div>

            {/* Preview Note */}
            <Card className="mt-6 bg-zinc-900/50 border-zinc-800">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-white font-medium mb-1">Preview Your Changes</h3>
                    <p className="text-zinc-500 text-sm">
                      After saving, visit the{' '}
                      <Link to="/Home" className="text-red-400 hover:underline">
                        home page
                      </Link>
                      {' '}to see your changes live.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        )}
      </div>
    </div>
  );
}