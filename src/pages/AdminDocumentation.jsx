import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, BookOpen, Box, Workflow, CheckCircle2, Code, 
  Settings, Search, Zap, ExternalLink, Rocket, GitCommit
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import DocArchitecture from '../components/docs/DocArchitecture';
import DocFeatures from '../components/docs/DocFeatures';
import DocStatus from '../components/docs/DocStatus';
import DocTechnical from '../components/docs/DocTechnical';
import DocOperations from '../components/docs/DocOperations';
import DocOnboarding from '../components/docs/DocOnboarding';
import DocChangelog from '../components/docs/DocChangelog';

export default function AdminDocumentation() {
  const [activeTab, setActiveTab] = useState('architecture');

  const tabs = [
    { key: 'onboarding', label: 'Onboarding Guide', icon: Rocket },
    { key: 'changelog', label: 'Changelog', icon: GitCommit },
    { key: 'architecture', label: 'Architecture', icon: Box },
    { key: 'features', label: 'Features & Workflows', icon: Workflow },
    { key: 'status', label: 'Feature Status', icon: CheckCircle2 },
    { key: 'technical', label: 'Technical', icon: Code },
    { key: 'operations', label: 'Operations', icon: Settings },
  ];

  const quickLinks = [
    { title: "Base44 Docs", url: "https://docs.base44.com", icon: ExternalLink },
    { title: "BLOXoffice Specs", url: "/AdminBloxofficeIntegration", icon: ExternalLink },
    { title: "API Issue Report", url: "/AdminBloxofficeReport", icon: ExternalLink },
    { title: "Feature Roadmap", url: "/AdminRoadmap", icon: ExternalLink },
    { title: "React Docs", url: "https://react.dev", icon: ExternalLink },
    { title: "Tailwind CSS", url: "https://tailwindcss.com", icon: ExternalLink },
    { title: "shadcn/ui", url: "https://ui.shadcn.com", icon: ExternalLink },
  ];

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Link to="/AdminDashboard">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-light text-white flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-red-500" />
                  System Documentation
                </h1>
                <p className="text-zinc-500 text-sm mt-1">
                  Single source of truth — Architecture, Features, Status, Technical, Operations
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-zinc-900 border border-zinc-800 p-1 flex-wrap h-auto">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <TabsTrigger 
                  key={tab.key} 
                  value={tab.key}
                  className="data-[state=active]:bg-red-600"
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent value="onboarding"><DocOnboarding /></TabsContent>
          <TabsContent value="changelog"><DocChangelog /></TabsContent>
          <TabsContent value="architecture"><DocArchitecture /></TabsContent>
          <TabsContent value="features"><DocFeatures /></TabsContent>
          <TabsContent value="status"><DocStatus /></TabsContent>
          <TabsContent value="technical"><DocTechnical /></TabsContent>
          <TabsContent value="operations"><DocOperations /></TabsContent>
        </Tabs>

        {/* Quick Links */}
        <Card className="bg-zinc-900 border-zinc-800 mt-8">
          <CardHeader>
            <CardTitle className="text-white text-lg font-light flex items-center gap-2">
              <Zap className="w-5 h-5 text-red-500" />
              Quick Reference Links
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 lg:grid-cols-7 gap-3">
              {quickLinks.map((link, i) => {
                const isExternal = link.url.startsWith('http');
                const Component = isExternal ? 'a' : Link;
                const props = isExternal 
                  ? { href: link.url, target: '_blank', rel: 'noopener noreferrer' }
                  : { to: link.url };
                return (
                  <Component
                    key={i}
                    {...props}
                    className="flex items-center gap-2 p-3 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 transition-colors text-zinc-300 hover:text-white"
                  >
                    <link.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm truncate">{link.title}</span>
                  </Component>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Complete Feature Summary Grid */}
        <Card className="bg-zinc-900/50 border-zinc-800 mt-8">
          <CardHeader>
            <CardTitle className="text-white text-lg font-light">Complete Module Map</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-6 text-sm">
              <div>
                <h4 className="text-red-400 font-medium mb-2">Content & Marketing</h4>
                <ul className="text-zinc-400 space-y-1">
                  <li>• Media Manager</li>
                  <li>• Fan Manager (Inner Circle)</li>
                  <li>• Newsletter System</li>
                  <li>• SEO Manager</li>
                  <li>• AI Marketing Assistant</li>
                  <li>• AI Publicist Toolkit</li>
                  <li>• Marketing Plan Builder</li>
                </ul>
              </div>
              <div>
                <h4 className="text-red-400 font-medium mb-2">Commerce & Revenue</h4>
                <ul className="text-zinc-400 space-y-1">
                  <li>• Revenue Analytics</li>
                  <li>• Waterfall & Rights</li>
                  <li>• Distribution Channels</li>
                  <li>• Merchandise Manager</li>
                  <li>• Product Attributes</li>
                  <li>• Stripe Checkout</li>
                  <li>• Pre-Order System</li>
                  <li>• Shopify Integration</li>
                  <li>• Purchase Tracking</li>
                </ul>
              </div>
              <div>
                <h4 className="text-red-400 font-medium mb-2">BLOXoffice Integration</h4>
                <ul className="text-zinc-400 space-y-1">
                  <li>• Ticket Checkout</li>
                  <li>• Ticket Validation</li>
                  <li>• Webhook Sync</li>
                  <li>• Merchandise Sync</li>
                  <li>• Analytics API</li>
                  <li>• Opt-Out Workflow</li>
                  <li>• Diagnostic Tool</li>
                  <li>• AI Waterfall Agent</li>
                </ul>
              </div>
              <div>
                <h4 className="text-red-400 font-medium mb-2">System & Admin</h4>
                <ul className="text-zinc-400 space-y-1">
                  <li>• Admin Dashboard</li>
                  <li>• Site Settings</li>
                  <li>• Dashboard Config</li>
                  <li>• Bug Tracking</li>
                  <li>• Issue Reporting</li>
                  <li>• Feature Roadmap</li>
                  <li>• This Documentation</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Version */}
        <div className="mt-8 text-center text-zinc-600 text-sm">
          <p>Documentation Last Updated: March 10, 2026 (Batch 6 — Audit Fixes: SDK standardization, domain corrections, security hardening, NFT blocking, Layout.js refactor)</p>
          <p className="mt-1">Platform: Base44 | Application: Seed of Doubt Filmmaker Website</p>
          <p className="mt-1 text-zinc-700">Universal BLOXoffice Co-op Filmmaker Template v1.0 (Beta)</p>
        </div>
      </div>
    </div>
  );
}