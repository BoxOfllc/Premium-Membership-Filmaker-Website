import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, ShoppingBag } from 'lucide-react';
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


  // WHAT: Settings configuration — each key includes is_public to control SiteSettings RLS visibility
  // WHY: is_public:false means only admins can read that setting via the entity API.
  //      Public-facing pages (Home, Screenings, etc.) only see is_public:true settings.
  //      Sensitive operational config should always be false.
  const settingsConfig = [
    { key: 'bloxoffice_environment', label: 'BLOXoffice Environment', description: 'Toggle between Test and Live mode. Test mode must be completed before going live.', type: 'select', options: ['test', 'live'], is_public: false },
    // WHAT: trailer_url removed — trailers now managed via AdminTrailers page (FilmTrailer entity with HLS streams)
    // WHY: Migrated from single YouTube embed to multi-cut OTT HLS streams via Clappr.js
    { key: 'hero_image_url', label: 'Hero Image URL', description: 'Main background image for homepage', placeholder: 'https://...', is_public: true },
    { key: 'bloxoffice_url', label: 'BLOXoffice URL', description: 'Link to your film on BLOXoffice', placeholder: 'https://bloxoffice.net/MovieDetails?movie=...', is_public: true },
    { key: 'imdb_url', label: 'IMDb URL', description: 'Link to your IMDb page', placeholder: 'https://www.imdb.com/title/...', is_public: true },
    { key: 'instagram_url', label: 'Instagram URL', description: 'Your film\'s Instagram profile', placeholder: 'https://instagram.com/...', is_public: true },
    { key: 'twitter_url', label: 'Twitter/X URL', description: 'Your film\'s Twitter/X profile', placeholder: 'https://twitter.com/...', is_public: true },
    { key: 'facebook_url', label: 'Facebook URL', description: 'Your film\'s Facebook page', placeholder: 'https://facebook.com/...', is_public: true },
    { key: 'youtube_url', label: 'YouTube URL', description: 'Your film\'s YouTube channel', placeholder: 'https://youtube.com/...', is_public: true },
    { key: 'shopify_enabled', label: 'Use Shopify for Merchandise', description: 'When enabled, merchandise sales will use your Shopify store instead of direct Stripe checkout.', type: 'toggle', is_public: false },
    { key: 'shopify_store_domain', label: 'Shopify Store Domain', description: 'Your Shopify store domain (e.g., my-store.myshopify.com)', placeholder: 'my-store.myshopify.com', group: 'shopify', is_public: false },
    { key: 'shopify_storefront_url', label: 'Shopify Storefront URL', description: 'Public URL where customers can browse your Shopify store', placeholder: 'https://my-store.com', group: 'shopify', is_public: true },
    { key: 'bloxoffice_shopify_webhook_url', label: 'BLOXoffice Webhook URL (Shopify)', description: 'The BLOXoffice endpoint that receives Shopify webhooks for analytics tracking. Provided by BLOXoffice.', placeholder: 'https://bloxoffice.net/functions/receiveShopifyWebhook', group: 'shopify', is_public: false }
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
      
      for (const config of settingsConfig) {
        const value = settings[config.key] || '';
        const existing = existingSettings.find(s => s.setting_key === config.key);

        if (existing) {
          if (existing.value !== value) {
            await base44.entities.SiteSettings.update(existing.id, { value });
          }
        } else if (value) {
          // WHAT: Pass is_public explicitly so the RLS rule works correctly from day one
          // WHY: Schema default of true may not apply if the platform omits the field —
          //      explicit is safer and ensures sensitive keys stay private
          await base44.entities.SiteSettings.create({
            setting_key: config.key,
            value: value,
            description: config.description,
            is_public: config.is_public !== false // WHAT: Defaults to true unless explicitly set to false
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