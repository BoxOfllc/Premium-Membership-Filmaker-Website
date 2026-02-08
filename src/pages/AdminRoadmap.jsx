import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Clock } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminRoadmap() {
  const features = {
    implemented: [
      {
        title: 'Modern Cinematic Homepage',
        description: 'Hero section with parallax effects, smooth animations, and film-quality design',
        category: 'Design'
      },
      {
        title: 'Synopsis Section',
        description: 'Elegant story presentation with visual quotes and gradient backgrounds',
        category: 'Content'
      },
      {
        title: 'Multi-Format Purchase Options',
        description: 'ForeverVision NFT, Collector\'s Edition, DVD, and Blu-Ray with dual Stripe/BLOXoffice integration',
        category: 'E-commerce'
      },
      {
        title: 'Homepage Merchandise Carousel',
        description: 'Dynamic carousel showcasing exclusive collectibles with direct purchase',
        category: 'E-commerce'
      },
      {
        title: 'Media Gallery',
        description: 'Masonry layout with lightbox, zoom, and downloadable press kit',
        category: 'Media'
      },
      {
        title: 'Cast & Crew Showcase',
        description: 'Professional headshots with hover effects and crew credits',
        category: 'Content'
      },
      {
        title: 'Inner Circle Newsletter',
        description: 'Fan signup with database storage and email notifications',
        category: 'Marketing'
      },
      {
        title: 'Social Media Integration',
        description: 'Footer links to Instagram, Twitter, Facebook, YouTube',
        category: 'Social'
      },
      {
        title: 'Admin Dashboard',
        description: 'Central hub with stats and quick access to all admin functions',
        category: 'Admin'
      },
      {
        title: 'Media Manager',
        description: 'Upload, organize, and manage film assets (images, videos, press materials)',
        category: 'Admin'
      },
      {
        title: 'Fan Manager',
        description: 'Manage Inner Circle subscribers with filtering and CSV export',
        category: 'Admin'
      },
      {
        title: 'Newsletter System',
        description: 'Create and send HTML newsletters to segmented fan lists',
        category: 'Admin'
      },
      {
        title: 'Site Settings',
        description: 'Configure trailer URLs, hero images, and social media links',
        category: 'Admin'
      },
      {
        title: 'AI Publicist Toolkit',
        description: 'Generate press releases, social posts, taglines, and marketing materials',
        category: 'Marketing'
      },
      {
        title: 'Email Notifications',
        description: 'Automatic alerts to BoxOfficeLLC@gmail.com for new signups',
        category: 'Automation'
      },
      {
        title: 'Mobile Responsive Design',
        description: 'Fully optimized for all screen sizes',
        category: 'Design'
      }
    ],
    planned: [
      {
        title: 'IMDb Integration',
        description: 'Pull cast/crew data and ratings from IMDb',
        category: 'Integration',
        priority: 'Medium'
      },
      {
        title: 'Screening Calendar',
        description: 'Display upcoming screenings with ticket purchase links',
        category: 'Events',
        priority: 'High'
      },
      {
        title: 'Behind-the-Scenes Blog',
        description: 'WordPress-style blog for production stories and updates',
        category: 'Content',
        priority: 'Medium'
      },
      {
        title: 'Advanced Analytics',
        description: 'Track visitor behavior, conversion rates, and engagement metrics',
        category: 'Analytics',
        priority: 'Medium'
      },
      {
        title: 'Fan Reviews/Testimonials',
        description: 'Curated review section from fans and critics',
        category: 'Social Proof',
        priority: 'Low'
      },
      {
        title: 'Trailer Variants',
        description: 'Multiple trailer versions for different platforms',
        category: 'Media',
        priority: 'Low'
      },
      {
        title: 'Press Coverage Feed',
        description: 'Automated feed of articles and mentions about the film',
        category: 'PR',
        priority: 'Low'
      },
      {
        title: 'WhatsApp Business Integration',
        description: 'Direct fan communication via WhatsApp',
        category: 'Communication',
        priority: 'Low'
      }
    ]
  };

  const categoryColors = {
    Design: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    Content: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    'E-commerce': 'bg-green-500/20 text-green-300 border-green-500/30',
    Media: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    Marketing: 'bg-red-500/20 text-red-300 border-red-500/30',
    Social: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    Admin: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    Automation: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    Integration: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    Events: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    Analytics: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
    'Social Proof': 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    PR: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
    Communication: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30'
  };

  const priorityColors = {
    High: 'bg-red-500/20 text-red-300 border-red-500/30',
    Medium: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    Low: 'bg-zinc-700 text-zinc-300 border-zinc-600'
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
              <h1 className="text-2xl font-light text-white">2.0 Feature Roadmap</h1>
              <p className="text-zinc-500 text-sm mt-1">
                {features.implemented.length} implemented • {features.planned.length} planned
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Implemented Features */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <CheckCircle2 className="w-6 h-6 text-green-400" />
            <h2 className="text-xl text-white font-light">Implemented Features</h2>
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
              {features.implemented.length} Live
            </Badge>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            {features.implemented.map((feature, index) => (
              <Card key={index} className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className="text-white font-medium">{feature.title}</h3>
                        <Badge className={categoryColors[feature.category]}>
                          {feature.category}
                        </Badge>
                      </div>
                      <p className="text-sm text-zinc-400">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Planned Features */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Clock className="w-6 h-6 text-zinc-500" />
            <h2 className="text-xl text-white font-light">Planned Features</h2>
            <Badge className="bg-zinc-700 text-zinc-300">
              {features.planned.length} Coming Soon
            </Badge>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            {features.planned.map((feature, index) => (
              <Card key={index} className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <Circle className="w-5 h-5 text-zinc-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className="text-white font-medium">{feature.title}</h3>
                        <div className="flex gap-2">
                          <Badge className={categoryColors[feature.category]}>
                            {feature.category}
                          </Badge>
                          <Badge className={priorityColors[feature.priority]}>
                            {feature.priority}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-zinc-400">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats Summary */}
        <Card className="mt-12 bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-4xl font-light text-green-400 mb-2">
                  {features.implemented.length}
                </div>
                <div className="text-sm text-zinc-500">Features Implemented</div>
              </div>
              <div>
                <div className="text-4xl font-light text-zinc-400 mb-2">
                  {features.planned.length}
                </div>
                <div className="text-sm text-zinc-500">Features Planned</div>
              </div>
              <div>
                <div className="text-4xl font-light text-purple-400 mb-2">
                  {Math.round((features.implemented.length / (features.implemented.length + features.planned.length)) * 100)}%
                </div>
                <div className="text-sm text-zinc-500">Completion Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}