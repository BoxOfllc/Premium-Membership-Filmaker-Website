import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, GripVertical, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

export default function AdminDashboardSettings() {
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    checkAuth();
    loadModules();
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

  const loadModules = async () => {
    try {
      const configs = await base44.entities.DashboardConfig.list('display_order');
      
      if (configs.length === 0) {
        // Initialize with default modules
        await initializeDefaultModules();
        const newConfigs = await base44.entities.DashboardConfig.list('display_order');
        setModules(newConfigs);
      } else {
        setModules(configs);
      }
    } catch (error) {
      console.error('Error loading modules:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const initializeDefaultModules = async () => {
    const defaultModules = [
      {
        module_id: 'revenue_analytics',
        is_enabled: true,
        display_order: 0,
        module_data: {
          title: 'Revenue Analytics',
          description: 'Track sales and revenue from BLOXoffice',
          icon: 'TrendingUp',
          href: '/AdminRevenueAnalytics',
          color: 'from-emerald-500 to-green-500'
        }
      },
      {
        module_id: 'media_manager',
        is_enabled: true,
        display_order: 1,
        module_data: {
          title: 'Media Manager',
          description: 'Upload key art, stills, and trailers',
          icon: 'Image',
          href: '/AdminMedia',
          color: 'from-purple-500 to-pink-500'
        }
      },
      {
        module_id: 'fan_manager',
        is_enabled: true,
        display_order: 2,
        module_data: {
          title: 'Fan Manager',
          description: 'Manage your fan and patron list',
          icon: 'Users',
          href: '/AdminFans',
          color: 'from-blue-500 to-cyan-500'
        }
      },
      {
        module_id: 'newsletters',
        is_enabled: true,
        display_order: 3,
        module_data: {
          title: 'Newsletters',
          description: 'Send updates to your community',
          icon: 'Mail',
          href: '/AdminNewsletters',
          color: 'from-red-500 to-orange-500'
        }
      },
      {
        module_id: 'waterfall_rights',
        is_enabled: true,
        display_order: 4,
        module_data: {
          title: 'Waterfall & Rights',
          description: 'Investor payback and distribution management',
          icon: 'TrendingUp',
          href: '/AdminWaterfall',
          color: 'from-emerald-500 to-teal-500'
        }
      },
      {
        module_id: 'marketing_assistant',
        is_enabled: true,
        display_order: 5,
        module_data: {
          title: 'AI Marketing Assistant',
          description: 'Campaign planning & strategy with AI',
          icon: 'TrendingUp',
          href: '/AdminMarketingAssistant',
          color: 'from-purple-500 to-violet-500'
        }
      },
      {
        module_id: 'publicist',
        is_enabled: true,
        display_order: 6,
        module_data: {
          title: 'AI Publicist',
          description: 'Generate marketing materials with AI',
          icon: 'FileText',
          href: '/AdminPublicist',
          color: 'from-pink-500 to-rose-500'
        }
      },
      {
        module_id: 'merchandise',
        is_enabled: true,
        display_order: 7,
        module_data: {
          title: 'Merchandise Manager',
          description: 'Manage products and NFTs via BLOXoffice',
          icon: 'Upload',
          href: '/AdminMerchandise',
          color: 'from-amber-500 to-yellow-500'
        }
      },
      {
        module_id: 'seo',
        is_enabled: true,
        display_order: 8,
        module_data: {
          title: 'SEO Manager',
          description: 'Optimize search engine visibility',
          icon: 'TrendingUp',
          href: '/AdminSEO',
          color: 'from-indigo-500 to-purple-500'
        }
      },
      {
        module_id: 'site_settings',
        is_enabled: true,
        display_order: 9,
        module_data: {
          title: 'Site Settings',
          description: 'Configure trailer links and settings',
          icon: 'Settings',
          href: '/AdminSettings',
          color: 'from-green-500 to-emerald-500'
        }
      },
      {
        module_id: 'documentation',
        is_enabled: true,
        display_order: 10,
        module_data: {
          title: 'Documentation',
          description: 'System architecture and technical reference',
          icon: 'BookOpen',
          href: '/AdminDocumentation',
          color: 'from-orange-500 to-amber-500'
        }
      },
      {
        module_id: 'bloxoffice_integration',
        is_enabled: true,
        display_order: 11,
        module_data: {
          title: 'BLOXoffice Integration',
          description: 'API specs and integration guide for BLOXoffice',
          icon: 'FileText',
          href: '/AdminBloxofficeIntegration',
          color: 'from-blue-500 to-indigo-500'
        }
      },
      {
        module_id: 'roadmap',
        is_enabled: true,
        display_order: 12,
        module_data: {
          title: '2.0 Roadmap',
          description: 'View implemented and planned features',
          icon: 'TrendingUp',
          href: '/AdminRoadmap',
          color: 'from-cyan-500 to-blue-500'
        }
      },
      {
        module_id: 'trailer_manager',
        is_enabled: true,
        display_order: 13,
        module_data: {
          title: 'Trailer Manager',
          description: 'Manage OTT-hosted trailer cuts (HLS streams)',
          icon: 'Film',
          href: '/AdminTrailers',
          color: 'from-red-500 to-rose-500'
        }
      },
      {
        module_id: 'drip_campaigns',
        is_enabled: true,
        display_order: 14,
        module_data: {
          title: 'Drip Campaigns',
          description: 'Automated email sequences for fan nurturing',
          icon: 'Mail',
          href: '/AdminDripCampaigns',
          color: 'from-orange-500 to-red-500'
        }
      },
      {
        module_id: 'screening_calendar',
        is_enabled: true,
        display_order: 15,
        module_data: {
          title: 'Screening Calendar',
          description: 'Manage screening events and ticket links',
          icon: 'Calendar',
          href: '/AdminScreenings',
          color: 'from-rose-500 to-red-500'
        }
      },
      {
        module_id: 'marketing_plan',
        is_enabled: true,
        display_order: 16,
        module_data: {
          title: 'Marketing Plan',
          description: 'Interactive Marketing & Distribution Planning tool',
          icon: 'Film',
          href: '/MarketingPlan',
          color: 'from-red-500 to-orange-500'
        }
      }
    ];

    await base44.entities.DashboardConfig.bulkCreate(defaultModules);
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(modules);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update display_order for all items
    const updatedItems = items.map((item, index) => ({
      ...item,
      display_order: index
    }));

    setModules(updatedItems);

    // Save to database
    try {
      await Promise.all(
        updatedItems.map(item =>
          base44.entities.DashboardConfig.update(item.id, { display_order: item.display_order })
        )
      );
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const toggleModule = async (moduleId, currentStatus) => {
    try {
      const module = modules.find(m => m.id === moduleId);
      await base44.entities.DashboardConfig.update(moduleId, { is_enabled: !currentStatus });
      
      setModules(modules.map(m => 
        m.id === moduleId ? { ...m, is_enabled: !currentStatus } : m
      ));
    } catch (error) {
      console.error('Error toggling module:', error);
    }
  };

  const resetToDefaults = async () => {
    if (!confirm('Reset dashboard to default configuration? This will restore all modules and their original order.')) return;
    
    setIsSaving(true);
    try {
      // Delete all existing configs
      const allModules = await base44.entities.DashboardConfig.list();
      await Promise.all(allModules.map(m => base44.entities.DashboardConfig.delete(m.id)));
      
      // Reinitialize defaults
      await initializeDefaultModules();
      const newConfigs = await base44.entities.DashboardConfig.list('display_order');
      setModules(newConfigs);
      
      alert('Dashboard reset to defaults');
    } catch (error) {
      console.error('Error resetting:', error);
      alert('Error resetting dashboard');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/AdminDashboard">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-light text-white">Dashboard Settings</h1>
                <p className="text-zinc-500 text-sm mt-1">Customize your admin dashboard modules</p>
              </div>
            </div>
            <Button
              onClick={resetToDefaults}
              disabled={isSaving}
              variant="outline"
              className="border-zinc-700 text-zinc-300"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset to Defaults
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <Card className="bg-zinc-900 border-zinc-800 mb-6">
          <CardHeader>
            <CardTitle className="text-white font-light text-base">Instructions</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-zinc-400 space-y-2">
            <p>• Drag and drop modules to reorder them on your dashboard</p>
            <p>• Toggle modules on/off to show or hide them</p>
            <p>• Changes are saved automatically</p>
            <p>• Use "Reset to Defaults" to restore original configuration</p>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="text-center text-zinc-500 py-12">Loading...</div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="modules">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="space-y-3"
                >
                  {modules.map((module, index) => (
                    <Draggable key={module.id} draggableId={module.id} index={index}>
                      {(provided, snapshot) => (
                        <Card
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`bg-zinc-900 border-zinc-800 transition-all ${
                            snapshot.isDragging ? 'shadow-2xl ring-2 ring-red-500' : ''
                          }`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              <div
                                {...provided.dragHandleProps}
                                className="cursor-grab active:cursor-grabbing text-zinc-600 hover:text-zinc-400"
                              >
                                <GripVertical className="w-5 h-5" />
                              </div>
                              
                              <div className="flex-1">
                                <h3 className="text-white font-medium">
                                  {module.module_data?.title}
                                </h3>
                                <p className="text-sm text-zinc-500">
                                  {module.module_data?.description}
                                </p>
                              </div>

                              <div className="flex items-center gap-3">
                                <Switch
                                  checked={module.is_enabled}
                                  onCheckedChange={() => toggleModule(module.id, module.is_enabled)}
                                />
                                {module.is_enabled ? (
                                  <Eye className="w-4 h-4 text-green-400" />
                                ) : (
                                  <EyeOff className="w-4 h-4 text-zinc-600" />
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}

        {/* Stats */}
        <Card className="bg-zinc-900/50 border-zinc-800 mt-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <p className="text-2xl text-white font-light">{modules.length}</p>
                <p className="text-sm text-zinc-500">Total Modules</p>
              </div>
              <div>
                <p className="text-2xl text-green-400 font-light">
                  {modules.filter(m => m.is_enabled).length}
                </p>
                <p className="text-sm text-zinc-500">Enabled</p>
              </div>
              <div>
                <p className="text-2xl text-zinc-600 font-light">
                  {modules.filter(m => !m.is_enabled).length}
                </p>
                <p className="text-sm text-zinc-500">Hidden</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}