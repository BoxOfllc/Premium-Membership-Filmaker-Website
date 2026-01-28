import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Code, Database, Zap, Shield } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function AdminBloxofficeIntegration() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <Link to="/AdminDashboard">
              <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-light text-white flex items-center gap-2">
                <Code className="w-6 h-6 text-red-500" />
                BLOXoffice Integration Documentation
              </h1>
              <p className="text-zinc-500 text-sm mt-1">Technical specifications for BLOXoffice developers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Tabs defaultValue="overview" className="space-y-8">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="overview" className="data-[state=active]:bg-red-600">
              Overview
            </TabsTrigger>
            <TabsTrigger value="revenue" className="data-[state=active]:bg-red-600">
              Revenue Analytics
            </TabsTrigger>
            <TabsTrigger value="merchandise" className="data-[state=active]:bg-red-600">
              Merchandise Sync
            </TabsTrigger>
            <TabsTrigger value="waterfall" className="data-[state=active]:bg-red-600">
              Waterfall & Rights
            </TabsTrigger>
            <TabsTrigger value="webhooks" className="data-[state=active]:bg-red-600">
              Webhooks
            </TabsTrigger>
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview" className="space-y-6">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Integration Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-zinc-300">
                <p>
                  This document provides technical specifications for BLOXoffice developers to implement 
                  backend API endpoints required for seamless integration with filmmaker management platforms.
                </p>
                <div className="space-y-2">
                  <h4 className="text-white font-medium">Authentication</h4>
                  <p className="text-sm">All API endpoints expect Bearer token authentication:</p>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">
Authorization: Bearer {'{'}BLOXOFFICE_API_KEY{'}'}
                  </pre>
                  <p className="text-sm text-zinc-500">
                    The API key is unique per filmmaker and should be generated in the BLOXoffice filmmaker dashboard.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-4 pt-4">
                  <div className="p-4 bg-zinc-800/50 rounded-lg">
                    <Shield className="w-8 h-8 text-green-400 mb-2" />
                    <h5 className="text-white font-medium mb-1">Secure</h5>
                    <p className="text-sm text-zinc-400">Bearer token authentication with HTTPS required</p>
                  </div>
                  <div className="p-4 bg-zinc-800/50 rounded-lg">
                    <Zap className="w-8 h-8 text-yellow-400 mb-2" />
                    <h5 className="text-white font-medium mb-1">Real-time</h5>
                    <p className="text-sm text-zinc-400">Webhook support for instant updates</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Revenue Analytics */}
          <TabsContent value="revenue" className="space-y-6">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Revenue Analytics API</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-zinc-300">
                <div>
                  <Badge className="bg-blue-500/20 text-blue-300 mb-2">POST</Badge>
                  <code className="text-sm text-green-400">https://bloxoffice.net/functions/getFilmmakerAnalytics</code>
                </div>
                <p className="text-sm">
                  Provides comprehensive revenue and sales data for the filmmaker's dashboard.
                </p>
                
                <div className="space-y-2">
                  <h4 className="text-white font-medium">Request Headers</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "Content-Type": "application/json",
  "Authorization": "Bearer {API_KEY}"
}`}</pre>
                </div>

                <div className="space-y-2">
                  <h4 className="text-white font-medium">Response Schema</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "totalRevenue": 15234.50,
  "netRevenue": 12187.60,
  "totalSales": 456,
  "totalRentals": 123,
  "averagePrice": 25.99,
  "currentBalance": 8500.00,
  "pendingPayout": 3687.60,
  "revenueOverTime": [
    { "date": "2026-01-15", "revenue": 1234.50 }
  ],
  "revenueByType": [
    { "name": "TVOD", "value": 8500.00 },
    { "name": "DVD", "value": 3200.00 }
  ],
  "salesByType": [
    { "name": "Digital", "count": 320 },
    { "name": "Physical", "count": 136 }
  ],
  "payoutHistory": [
    { "date": "2026-01-01", "amount": 2500.00, "transactionId": "payout_abc123" }
  ]
}`}</pre>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <p className="text-sm text-blue-300">
                    <strong>Implementation Priority:</strong> ✅ Required - Currently in use
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Merchandise */}
          <TabsContent value="merchandise" className="space-y-6">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Merchandise Sync API</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-zinc-300">
                <div>
                  <Badge className="bg-blue-500/20 text-blue-300 mb-2">POST</Badge>
                  <code className="text-sm text-green-400">https://bloxoffice.net/functions/syncMerchandise</code>
                </div>
                <p className="text-sm">
                  Syncs merchandise products (physical items, NFTs, digital products) to BLOXoffice marketplace.
                </p>
                
                <div className="space-y-2">
                  <h4 className="text-white font-medium">Request Body</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "title": "Limited Edition Poster",
  "description": "24x36 theatrical poster",
  "price": 29.99,
  "image_url": "https://...",
  "product_type": "physical",
  "stock_quantity": 100,
  "custom_attributes": {
    "Size": "24x36",
    "Color": "Full Color",
    "Material": "Premium Paper"
  },
  "metadata": {
    "category": "poster",
    "film": "Seed of Doubt"
  },
  "nft_config": {
    "contract_address": "0x...",
    "metadata_url": "ipfs://...",
    "is_serialized": true
  }
}`}</pre>
                </div>

                <div className="space-y-2">
                  <h4 className="text-white font-medium">Response Schema</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "success": true,
  "product_id": "blox_prod_xyz789",
  "marketplace_url": "https://bloxoffice.net/marketplace/prod_xyz789",
  "message": "Product synced successfully"
}`}</pre>
                </div>

                <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4 space-y-2">
                  <p className="text-sm text-purple-300">
                    <strong>Product Attributes:</strong> Filmmakers can define custom dropdown menus for products
                  </p>
                  <ul className="text-xs text-purple-200 space-y-1 ml-4">
                    <li>• Size options (Small, Medium, Large, XL, etc.)</li>
                    <li>• State/Region selection for regional products</li>
                    <li>• Color variants</li>
                    <li>• Custom text fields or numeric inputs</li>
                    <li>• Unlimited custom attributes per product</li>
                  </ul>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                  <p className="text-sm text-yellow-300">
                    <strong>Notes:</strong>
                  </p>
                  <ul className="text-xs text-yellow-200 space-y-1 ml-4 mt-2">
                    <li>• <code>nft_config</code> is only required when <code>product_type</code> is "nft"</li>
                    <li>• BLOXoffice should handle serialized NFT minting for film merchandise</li>
                    <li>• Stock quantity tracking should sync bidirectionally</li>
                    <li>• <code>custom_attributes</code> object contains filmmaker-defined product options</li>
                  </ul>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <p className="text-sm text-blue-300">
                    <strong>Implementation Priority:</strong> ✅ Required - Currently in use
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Waterfall */}
          <TabsContent value="waterfall" className="space-y-6">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Waterfall Revenue Attribution API</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-zinc-300">
                <div>
                  <Badge className="bg-blue-500/20 text-blue-300 mb-2">POST</Badge>
                  <code className="text-sm text-green-400">https://bloxoffice.net/functions/getWaterfallRevenue</code>
                </div>
                <p className="text-sm">
                  Provides detailed revenue breakdown for waterfall payment calculations.
                </p>
                
                <div className="space-y-2">
                  <h4 className="text-white font-medium">Request Body</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "start_date": "2026-01-01",
  "end_date": "2026-01-31"
}`}</pre>
                </div>

                <div className="space-y-2">
                  <h4 className="text-white font-medium">Response Schema</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "period": { "start": "2026-01-01", "end": "2026-01-31" },
  "gross_revenue": 5234.50,
  "platform_fees": 1046.90,
  "net_revenue": 4187.60,
  "revenue_by_channel": [
    {
      "channel_id": "roku_fast_123",
      "channel_name": "Roku FAST",
      "channel_type": "FAST",
      "gross_revenue": 2100.00,
      "fees": 420.00,
      "net_revenue": 1680.00
    }
  ],
  "revenue_by_format": [
    {
      "format": "TVOD",
      "gross_revenue": 3000.00,
      "transaction_count": 120
    }
  ]
}`}</pre>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                  <p className="text-sm text-amber-300">
                    <strong>Implementation Priority:</strong> 📋 Medium Priority - Future enhancement
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Opt-Out Notice Reception</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-zinc-300">
                <div>
                  <Badge className="bg-blue-500/20 text-blue-300 mb-2">POST</Badge>
                  <code className="text-sm text-green-400">https://bloxoffice.net/functions/receiveOptOutNotice</code>
                </div>
                <p className="text-sm">
                  Receives filmmaker opt-out notices when they choose to leave the BLOXoffice platform.
                </p>
                
                <div className="space-y-2">
                  <h4 className="text-white font-medium">Request Body</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "filmmaker_email": "filmmaker@example.com",
  "filmmaker_name": "John Director",
  "film_title": "Seed of Doubt",
  "managed_channels": [
    {
      "channel_name": "Roku FAST Channel",
      "channel_type": "FAST",
      "platform": "Roku"
    }
  ],
  "opt_out_date": "2026-01-28T10:00:00Z",
  "reason": "Filmmaker-initiated platform exit"
}`}</pre>
                </div>

                <div className="space-y-2">
                  <h4 className="text-white font-medium">Expected Actions</h4>
                  <ul className="text-sm space-y-1 ml-4">
                    <li>1. Create support ticket for filmmaker transition team</li>
                    <li>2. Flag all managed channels for transition planning</li>
                    <li>3. Send confirmation email to filmmaker</li>
                    <li>4. Initiate contract review process</li>
                  </ul>
                </div>

                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                  <p className="text-sm text-red-300">
                    <strong>Implementation Priority:</strong> 🔄 High Priority
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Webhooks */}
          <TabsContent value="webhooks" className="space-y-6">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Webhook Events (Future Enhancement)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-zinc-300">
                <p className="text-sm">
                  BLOXoffice should support webhooks to push real-time updates to filmmaker platforms.
                </p>

                <div className="space-y-2">
                  <h4 className="text-white font-medium">Revenue Event</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "event_type": "revenue.received",
  "timestamp": "2026-01-28T10:00:00Z",
  "film_id": "seed_of_doubt_123",
  "amount": 125.50,
  "channel": "ROKU_FAST",
  "transaction_id": "txn_abc123"
}`}</pre>
                </div>

                <div className="space-y-2">
                  <h4 className="text-white font-medium">Payout Event</h4>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm overflow-x-auto">{`{
  "event_type": "payout.completed",
  "timestamp": "2026-01-28T10:00:00Z",
  "film_id": "seed_of_doubt_123",
  "amount": 2500.00,
  "payout_id": "payout_xyz789"
}`}</pre>
                </div>

                <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-4">
                  <p className="text-sm text-zinc-300">
                    <strong>Webhook Endpoint:</strong> The filmmaker platform will expose:
                  </p>
                  <code className="text-sm text-green-400">POST /functions/bloxofficeWebhook</code>
                  <p className="text-xs text-zinc-500 mt-2">
                    This endpoint will validate the webhook signature and update relevant entities.
                  </p>
                </div>

                <div className="bg-zinc-700/30 border border-zinc-600/30 rounded-lg p-4">
                  <p className="text-sm text-zinc-400">
                    <strong>Implementation Priority:</strong> 📋 Future Enhancement
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Security & Best Practices</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-zinc-300 text-sm">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-green-400 mt-0.5" />
                  <div>
                    <strong>API Key Rotation:</strong> Support key regeneration with grace period
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-green-400 mt-0.5" />
                  <div>
                    <strong>Rate Limiting:</strong> Implement per-filmmaker rate limits (suggested: 100 req/min)
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-green-400 mt-0.5" />
                  <div>
                    <strong>Signature Validation:</strong> Sign webhook payloads with HMAC-SHA256
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-green-400 mt-0.5" />
                  <div>
                    <strong>HTTPS Only:</strong> All endpoints must use TLS 1.2+
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Support */}
        <Card className="bg-zinc-900/50 border-zinc-800 mt-8">
          <CardHeader>
            <CardTitle className="text-white text-base font-light flex items-center gap-2">
              <Database className="w-4 h-4 text-red-500" />
              Testing & Support
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-zinc-400 space-y-3">
            <div>
              <strong className="text-white">Sandbox Environment:</strong>
              <p className="mt-1">
                For development and testing: <code className="text-green-400">https://sandbox.bloxoffice.net/functions/*</code>
              </p>
              <p className="text-xs text-zinc-500 mt-1">Test API keys should be prefixed with <code>test_</code></p>
            </div>
            <div>
              <strong className="text-white">Diagnostic Tool:</strong>
              <p className="mt-1">
                The filmmaker platform includes a diagnostic tool at <code className="text-blue-400">/AdminBloxofficeTest</code> that tests connectivity and provides detailed error logging.
              </p>
            </div>
            <div className="pt-2 border-t border-zinc-800">
              <p className="text-zinc-500">
                This integration specification is designed for BLOXoffice co-op filmmakers. 
                Any filmmaker using BLOXoffice services can implement this platform on their own movie website.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}