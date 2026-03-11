import React, { useState, useMemo } from 'react';
import { DollarSign, Calendar, TrendingUp, Users, Film, Settings, Plus, X, Edit2, Check, Bot } from 'lucide-react';
import DistributionConsultantChat from '../components/admin/DistributionConsultantChat';

const SeedOfDoubtPlan = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showSettings, setShowSettings] = useState(false);
  
  const [totalBudget, setTotalBudget] = useState(225000);
  const [revenueGoal, setRevenueGoal] = useState(5000000);
  const [timelineMonths, setTimelineMonths] = useState(18);
  const [targetViews, setTargetViews] = useState(2500000);
  
  const [unions, setUnions] = useState({
    sag: false,
    dga: false,
    wga: false,
    iatse: false,
    teamsters: false
  });

  const getBudgetCategory = (budget) => {
    if (budget < 1000) return { name: 'No Budget', color: 'text-gray-400' };
    if (budget < 10000) return { name: 'Ultra Low Budget', color: 'text-red-400' };
    if (budget < 50000) return { name: 'Low Budget', color: 'text-orange-400' };
    if (budget < 150000) return { name: 'Mid Budget', color: 'text-yellow-400' };
    if (budget < 300000) return { name: 'High Budget', color: 'text-green-400' };
    if (budget < 500000) return { name: 'Premium Budget', color: 'text-blue-400' };
    return { name: 'Major Budget', color: 'text-purple-400' };
  };

  const budgetCategory = getBudgetCategory(totalBudget);

  const initialActionPlan = [
    {
      category: 'Immediate Actions (Week 1)',
      actions: [
        { text: 'Hire PR firm specializing in indie film/thriller genre', completed: false },
        { text: 'Set up BLOXoffice technical infrastructure on Roku', completed: false },
        { text: 'Create Filmhub account and begin upload process', completed: false },
        { text: 'Establish social media presence (Instagram, TikTok, Twitter/X, Facebook)', completed: false },
        { text: 'Design and order all marketing materials', completed: false },
        { text: 'Set up Google Analytics, Facebook Pixel, and tracking URLs', completed: false },
        { text: 'Create press kit with high-res images, synopsis, bios', completed: false }
      ]
    },
    {
      category: 'Content Creation (Weeks 1-3)',
      actions: [
        { text: 'Cut 3 trailers: 15-sec (TikTok), 30-sec (Instagram), 2-min (YouTube)', completed: false },
        { text: 'Create 20+ social media content pieces (behind-scenes, cast interviews)', completed: false },
        { text: 'Design key art variations for different platforms', completed: false },
        { text: 'Write 10 blog posts about gaslighting, psychological thrillers', completed: false },
        { text: 'Record podcast interview circuit (submit to 50 true crime/film podcasts)', completed: false },
        { text: 'Create BLOXoffice app tutorial video', completed: false },
        { text: 'Design email templates and welcome sequence', completed: false }
      ]
    },
    {
      category: 'Platform Strategy (Ongoing)',
      actions: [
        { text: 'BLOXoffice: Focus on TVOD ($4.99 rental, $9.99 purchase) + AVOD', completed: false },
        { text: 'Filmhub: Let them pitch to Netflix, Amazon Prime, Tubi, Pluto TV, Roku Channel', completed: false },
        { text: 'Track which platforms convert best and adjust marketing spend', completed: false },
        { text: 'Create platform-specific landing pages', completed: false },
        { text: 'Implement referral program on BLOXoffice (10% discount for referrals)', completed: false },
        { text: 'Monitor user feedback and platform performance weekly', completed: false }
      ]
    },
    {
      category: 'Marketing Execution (Weeks 4-12)',
      actions: [
        { text: 'Launch Facebook/Instagram ads targeting thriller fans, 25-54 demo', completed: false },
        { text: 'Run TikTok campaign with psychological thriller creators', completed: false },
        { text: 'Pitch to entertainment journalists and genre bloggers', completed: false },
        { text: 'Submit to strategic film festivals with good ROI', completed: false },
        { text: 'Host virtual Q&A events with cast/director', completed: false },
        { text: 'Partner with domestic violence awareness organizations', completed: false }
      ]
    }
  ];

  const [actionPlan, setActionPlan] = useState(initialActionPlan);
  const [editingAction, setEditingAction] = useState(null);
  const [editText, setEditText] = useState('');
  const [newActionText, setNewActionText] = useState('');
  const [addingToCategory, setAddingToCategory] = useState(null);

  const budgetData = useMemo(() => {
    return {
      categories: [
        {
          name: 'Digital Marketing',
          budget: Math.round(totalBudget * 0.333),
          subcategories: [
            { item: 'Social Media Advertising', percent: 0.333 },
            { item: 'Google/YouTube Ads', percent: 0.200 },
            { item: 'Influencer Partnerships', percent: 0.160 },
            { item: 'Content Creation', percent: 0.107 },
            { item: 'Email Marketing', percent: 0.067 },
            { item: 'Podcast Advertising', percent: 0.093 },
            { item: 'Retargeting Campaigns', percent: 0.040 }
          ]
        },
        {
          name: 'BLOXoffice App Marketing',
          budget: Math.round(totalBudget * 0.200),
          subcategories: [
            { item: 'App Store Optimization', percent: 0.111 },
            { item: 'Roku Channel Store Promotion', percent: 0.178 },
            { item: 'App Install Campaigns', percent: 0.333 },
            { item: 'User Acquisition Incentives', percent: 0.156 },
            { item: 'App Demo Videos', percent: 0.111 }
          ]
        },
        {
          name: 'PR & Publicity',
          budget: Math.round(totalBudget * 0.156),
          subcategories: [
            { item: 'PR Firm Retainer', percent: 0.514 },
            { item: 'Press Kit & Materials', percent: 0.086 },
            { item: 'Film Festival Submissions', percent: 0.143 },
            { item: 'Screening Events', percent: 0.171 },
            { item: 'Media Monitoring', percent: 0.086 }
          ]
        },
        {
          name: 'Traditional Marketing',
          budget: Math.round(totalBudget * 0.111),
          subcategories: [
            { item: 'Billboard/Transit Ads', percent: 0.480 },
            { item: 'Print Ads', percent: 0.200 },
            { item: 'Radio Spots', percent: 0.200 },
            { item: 'Promotional Materials', percent: 0.120 }
          ]
        },
        {
          name: 'Platform & Distribution',
          budget: Math.round(totalBudget * 0.133),
          subcategories: [
            { item: 'Filmhub Upload', percent: 0.067 },
            { item: 'Platform Marketing Assets', percent: 0.167 },
            { item: 'Closed Captioning', percent: 0.267 },
            { item: 'Quality Control', percent: 0.167 },
            { item: 'Legal Review', percent: 0.167 },
            { item: 'Analytics Setup', percent: 0.167 }
          ]
        },
        {
          name: 'Contingency & Testing',
          budget: Math.round(totalBudget * 0.067),
          subcategories: [
            { item: 'A/B Testing Budget', percent: 0.333 },
            { item: 'Emergency Response Fund', percent: 0.333 },
            { item: 'Additional Opportunities', percent: 0.333 }
          ]
        }
      ]
    };
  }, [totalBudget]);

  const revenueProjections = useMemo(() => {
    const months = Math.min(timelineMonths, 24);
    const projections = [];
    const monthlyRevenue = revenueGoal / months;
    
    for (let i = 1; i <= months; i++) {
      let growthMultiplier;
      if (i <= 3) {
        growthMultiplier = 0.3 + (i * 0.15);
      } else if (i <= 12) {
        growthMultiplier = 0.6 + ((i - 3) * 0.15);
      } else {
        growthMultiplier = 2.0;
      }
      
      const total = Math.round(monthlyRevenue * growthMultiplier);
      const bloxoffice = Math.round(total * 0.65);
      const filmhub = total - bloxoffice;
      
      projections.push({
        month: 'Month ' + i,
        bloxoffice: bloxoffice,
        filmhub: filmhub,
        total: total
      });
    }
    
    return projections;
  }, [revenueGoal, timelineMonths]);

  const cumulativeRevenue = useMemo(() => {
    return revenueProjections.reduce((acc, curr, idx) => {
      const previous = idx > 0 ? acc[idx - 1] : 0;
      acc.push(previous + curr.total);
      return acc;
    }, []);
  }, [revenueProjections]);

  const calculatedTotalBudget = useMemo(() => {
    return budgetData.categories.reduce((sum, cat) => sum + cat.budget, 0);
  }, [budgetData]);

  const derivedMetrics = useMemo(() => {
    const appDownloads = Math.round(targetViews * 0.06);
    const avgRevenuePerView = revenueGoal / targetViews;
    const requiredCPA = totalBudget / appDownloads;
    
    return {
      appDownloads: appDownloads,
      avgRevenuePerView: avgRevenuePerView.toFixed(2),
      requiredCPA: requiredCPA.toFixed(2),
      breakEvenMonth: Math.ceil(totalBudget / (revenueGoal / timelineMonths))
    };
  }, [targetViews, revenueGoal, totalBudget, timelineMonths]);

  const formatNumber = (num) => {
    if (num >= 1000000) return '$' + (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return '$' + (num / 1000).toFixed(0) + 'K';
    return '$' + num;
  };

  const formatViews = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
    return num.toString();
  };

  const toggleActionComplete = (catIdx, actionIdx) => {
    const newPlan = [...actionPlan];
    newPlan[catIdx].actions[actionIdx].completed = !newPlan[catIdx].actions[actionIdx].completed;
    setActionPlan(newPlan);
  };

  const startEditAction = (catIdx, actionIdx) => {
    setEditingAction({ catIdx, actionIdx });
    setEditText(actionPlan[catIdx].actions[actionIdx].text);
  };

  const saveEditAction = () => {
    if (editingAction && editText.trim()) {
      const newPlan = [...actionPlan];
      newPlan[editingAction.catIdx].actions[editingAction.actionIdx].text = editText.trim();
      setActionPlan(newPlan);
      setEditingAction(null);
      setEditText('');
    }
  };

  const deleteAction = (catIdx, actionIdx) => {
    const newPlan = [...actionPlan];
    newPlan[catIdx].actions.splice(actionIdx, 1);
    setActionPlan(newPlan);
  };

  const addNewAction = (catIdx) => {
    if (newActionText.trim()) {
      const newPlan = [...actionPlan];
      newPlan[catIdx].actions.push({ text: newActionText.trim(), completed: false });
      setActionPlan(newPlan);
      setNewActionText('');
      setAddingToCategory(null);
    }
  };

  const toggleUnion = (unionKey) => {
    setUnions(prev => ({ ...prev, [unionKey]: !prev[unionKey] }));
  };

  const timeline = [
    {
      phase: 'Pre-Launch (Weeks 1-4)',
      tasks: ['Set up BLOXoffice Roku channel', 'Upload film to Filmhub', 'Create all marketing assets', 'Launch social media accounts']
    },
    {
      phase: 'Launch (Weeks 5-8)',
      tasks: ['Official release on BLOXoffice', 'Filmhub platform approvals', 'Full social media campaign', 'Press release distribution']
    },
    {
      phase: 'Growth (Weeks 9-16)',
      tasks: ['Expand to additional Filmhub platforms', 'Retargeting campaigns', 'User-generated content push', 'Festival circuit']
    },
    {
      phase: 'Sustain (Weeks 17+)',
      tasks: ['Maintain social presence', 'Seasonal campaigns', 'Platform optimization', 'Analytics review']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Film className="w-10 h-10 text-purple-400" />
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Seed of Doubt
                </h1>
                <p className="text-gray-300">Marketing & Distribution Strategy</p>
              </div>
            </div>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition-all"
            >
              <Settings className="w-5 h-5" />
              <span>Adjust Scenario</span>
            </button>
          </div>

          {showSettings && (
            <div className="bg-slate-800/80 p-6 rounded-lg border border-purple-500/30 mb-6">
              <h3 className="text-xl font-bold mb-4 text-purple-300">Scenario Parameters</h3>
              
              <div className="mb-6 p-4 bg-purple-900/30 rounded border border-purple-500/30">
                <h4 className="font-bold text-purple-300 mb-3">Union Affiliations</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[
                    { key: 'sag', label: 'SAG-AFTRA' },
                    { key: 'dga', label: 'DGA' },
                    { key: 'wga', label: 'WGA' },
                    { key: 'iatse', label: 'IATSE' },
                    { key: 'teamsters', label: 'Teamsters' }
                  ].map(union => (
                    <label key={union.key} className="flex items-center gap-2 cursor-pointer bg-slate-700/50 p-2 rounded hover:bg-slate-700">
                      <input
                        type="checkbox"
                        checked={unions[union.key]}
                        onChange={() => toggleUnion(union.key)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-300">{union.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm text-gray-300">
                      Total Marketing Budget: {formatNumber(totalBudget)}
                    </label>
                    <span className={'text-sm font-bold ' + budgetCategory.color}>
                      {budgetCategory.name}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="1000000"
                    step="500"
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>$500</span>
                    <span>$1M</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Revenue Goal: {formatNumber(revenueGoal)}
                  </label>
                  <input
                    type="range"
                    min="100000"
                    max="250000000"
                    step="100000"
                    value={revenueGoal}
                    onChange={(e) => setRevenueGoal(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>$100K</span>
                    <span>$250M</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Timeline: {timelineMonths} Months
                  </label>
                  <input
                    type="range"
                    min="6"
                    max="36"
                    step="3"
                    value={timelineMonths}
                    onChange={(e) => setTimelineMonths(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>6 months</span>
                    <span>36 months</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Target Views: {formatViews(targetViews)}
                  </label>
                  <input
                    type="range"
                    min="10000"
                    max="500000000"
                    step="100000"
                    value={targetViews}
                    onChange={(e) => setTargetViews(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>10K</span>
                    <span>500M</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-purple-900/30 rounded border border-purple-500/30">
                <h4 className="font-bold text-purple-300 mb-2">Calculated Metrics</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Required App Downloads</p>
                    <p className="text-lg font-bold text-green-400">{derivedMetrics.appDownloads.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Avg Revenue/View</p>
                    <p className="text-lg font-bold text-blue-400">${derivedMetrics.avgRevenuePerView}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Max CPA</p>
                    <p className="text-lg font-bold text-yellow-400">${derivedMetrics.requiredCPA}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Break-Even Month</p>
                    <p className="text-lg font-bold text-pink-400">~{derivedMetrics.breakEvenMonth}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-purple-800/30 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5 text-green-400" />
                <span className="text-sm text-gray-300">Total Budget</span>
              </div>
              <p className="text-2xl font-bold">{formatNumber(calculatedTotalBudget)}</p>
              <p className={'text-xs mt-1 ' + budgetCategory.color}>{budgetCategory.name}</p>
            </div>
            <div className="bg-purple-800/30 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                <span className="text-sm text-gray-300">Revenue Goal</span>
              </div>
              <p className="text-2xl font-bold">{formatNumber(revenueGoal)}</p>
            </div>
            <div className="bg-purple-800/30 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-yellow-400" />
                <span className="text-sm text-gray-300">Timeline</span>
              </div>
              <p className="text-2xl font-bold">{timelineMonths} Months</p>
            </div>
            <div className="bg-purple-800/30 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-pink-400" />
                <span className="text-sm text-gray-300">Target Views</span>
              </div>
              <p className="text-2xl font-bold">{formatViews(targetViews)}</p>
            </div>
          </div>
        </header>

        <nav className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['overview', 'budget', 'timeline', 'actions', 'revenue', 'consultant'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={'px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ' + (
                activeTab === tab
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-purple-800/30 text-gray-300 hover:bg-purple-700/30'
              )}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/30">
              <h2 className="text-2xl font-bold mb-4">Film Overview</h2>
              <p className="text-gray-300 mb-2"><strong>Title:</strong> Seed of Doubt</p>
              <p className="text-gray-300 mb-2"><strong>Genre:</strong> Psychological Thriller</p>
              <p className="text-gray-300 mb-4"><strong>Synopsis:</strong> A couples dream home becomes a nightmare with new tenants, leading to gaslighting and psychological abuse.</p>
              
              {(unions.sag || unions.dga || unions.wga || unions.iatse || unions.teamsters) && (
                <div className="mt-4 p-3 bg-blue-900/20 rounded border border-blue-500/30">
                  <p className="text-sm font-bold text-blue-300 mb-2">Union Affiliations:</p>
                  <div className="flex flex-wrap gap-2">
                    {unions.sag && <span className="px-2 py-1 bg-blue-600/30 rounded text-xs">SAG-AFTRA</span>}
                    {unions.dga && <span className="px-2 py-1 bg-blue-600/30 rounded text-xs">DGA</span>}
                    {unions.wga && <span className="px-2 py-1 bg-blue-600/30 rounded text-xs">WGA</span>}
                    {unions.iatse && <span className="px-2 py-1 bg-blue-600/30 rounded text-xs">IATSE</span>}
                    {unions.teamsters && <span className="px-2 py-1 bg-blue-600/30 rounded text-xs">Teamsters</span>}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'budget' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/30">
              <h2 className="text-2xl font-bold mb-4">Budget Breakdown</h2>
              <p className="text-gray-300 mb-6">Total: <span className="text-2xl font-bold text-green-400">{formatNumber(calculatedTotalBudget)}</span></p>
              {budgetData.categories.map((cat, i) => (
                <div key={i} className="mb-4 p-4 bg-purple-900/20 rounded">
                  <div className="flex justify-between mb-2">
                    <h3 className="font-bold text-purple-300">{cat.name}</h3>
                    <span className="text-green-400">{formatNumber(cat.budget)}</span>
                  </div>
                  {cat.subcategories.map((sub, j) => (
                    <div key={j} className="flex justify-between text-sm p-2 bg-slate-800/50 rounded mb-1">
                      <span className="text-gray-300">{sub.item}</span>
                      <span className="text-gray-100">{formatNumber(Math.round(cat.budget * sub.percent))}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/30">
              <h2 className="text-2xl font-bold mb-6">Campaign Timeline</h2>
              {timeline.map((phase, idx) => (
                <div key={idx} className="mb-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-grow">
                      <h3 className="text-xl font-bold text-purple-300 mb-3">{phase.phase}</h3>
                      <div className="grid md:grid-cols-2 gap-2">
                        {phase.tasks.map((task, taskIdx) => (
                          <div key={taskIdx} className="bg-purple-900/20 p-3 rounded border border-purple-500/20 text-sm text-gray-300">
                            <span className="text-purple-400 mr-2">•</span>
                            {task}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  {idx < timeline.length - 1 && (
                    <div className="ml-4 h-8 w-0.5 bg-purple-600/30 my-2"></div>
                  )}
                </div>
              ))}
            </div>

            <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/30">
              <h2 className="text-2xl font-bold mb-4">Gantt Chart</h2>
              <div className="overflow-x-auto">
                <div className="min-w-[800px]">
                  <div className="grid grid-cols-13 gap-1 mb-2 text-xs text-gray-400">
                    <div className="col-span-1"></div>
                    {['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'].map((m, i) => (
                      <div key={i} className="text-center">{m}</div>
                    ))}
                  </div>
                  {[
                    { task: 'Pre-Launch', start: 0, duration: 1 },
                    { task: 'Platform Launch', start: 1, duration: 1 },
                    { task: 'Marketing Push', start: 1, duration: 3 },
                    { task: 'PR Campaign', start: 1, duration: 4 },
                    { task: 'Influencers', start: 1, duration: 6 },
                    { task: 'Filmhub Distro', start: 1, duration: 12 },
                    { task: 'BLOXoffice Opt', start: 0, duration: 12 },
                    { task: 'Festivals', start: 2, duration: 6 },
                    { task: 'Retargeting', start: 3, duration: 9 }
                  ].map((item, idx) => (
                    <div key={idx} className="grid grid-cols-13 gap-1 mb-2">
                      <div className="col-span-1 text-xs text-gray-300 pr-2 text-right">{item.task}</div>
                      {[...Array(12)].map((_, monthIdx) => (
                        <div
                          key={monthIdx}
                          className={'h-6 rounded ' + (
                            monthIdx >= item.start && monthIdx < item.start + item.duration
                              ? 'bg-purple-600'
                              : 'bg-slate-700/30'
                          )}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/30">
              <h2 className="text-2xl font-bold mb-4">Action Items Checklist</h2>
              <p className="text-gray-300 mb-6 text-sm">Check off items as you complete them. Edit or add custom actions.</p>
              
              {actionPlan.map((section, catIdx) => (
                <div key={catIdx} className="mb-6">
                  <h3 className="text-xl font-bold text-purple-300 mb-3 flex items-center gap-2">
                    <span className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
                      {catIdx + 1}
                    </span>
                    {section.category}
                  </h3>
                  <div className="space-y-2">
                    {section.actions.map((action, actionIdx) => (
                      <div key={actionIdx} className="bg-purple-900/20 p-3 rounded border border-purple-500/20 flex items-start gap-3 group">
                        <input
                          type="checkbox"
                          checked={action.completed}
                          onChange={() => toggleActionComplete(catIdx, actionIdx)}
                          className="mt-1 w-4 h-4 cursor-pointer"
                        />
                        
                        {editingAction && editingAction.catIdx === catIdx && editingAction.actionIdx === actionIdx ? (
                          <div className="flex-grow flex items-center gap-2">
                            <input
                              type="text"
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              className="flex-grow bg-slate-700 border border-purple-500/30 rounded px-3 py-1 text-sm text-white"
                              autoFocus
                            />
                            <button
                              onClick={saveEditAction}
                              className="p-1 bg-green-600 hover:bg-green-700 rounded"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingAction(null)}
                              className="p-1 bg-red-600 hover:bg-red-700 rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className={'text-sm flex-grow ' + (action.completed ? 'text-gray-500 line-through' : 'text-gray-300')}>
                              {action.text}
                            </span>
                            <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                              <button
                                onClick={() => startEditAction(catIdx, actionIdx)}
                                className="p-1 bg-blue-600 hover:bg-blue-700 rounded"
                                title="Edit"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => deleteAction(catIdx, actionIdx)}
                                className="p-1 bg-red-600 hover:bg-red-700 rounded"
                                title="Delete"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                    
                    {addingToCategory === catIdx ? (
                      <div className="bg-purple-900/20 p-3 rounded border border-purple-500/20 flex items-center gap-2">
                        <input
                          type="text"
                          value={newActionText}
                          onChange={(e) => setNewActionText(e.target.value)}
                          placeholder="Enter new action item..."
                          className="flex-grow bg-slate-700 border border-purple-500/30 rounded px-3 py-1 text-sm text-white"
                          autoFocus
                        />
                        <button
                          onClick={() => addNewAction(catIdx)}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => {
                            setAddingToCategory(null);
                            setNewActionText('');
                          }}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAddingToCategory(catIdx)}
                        className="w-full bg-purple-900/20 hover:bg-purple-900/40 p-3 rounded border border-purple-500/20 border-dashed flex items-center justify-center gap-2 text-sm text-purple-300 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        Add Custom Action
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/30">
              <h2 className="text-2xl font-bold mb-4">Progress Overview</h2>
              {actionPlan.map((section, idx) => {
                const completed = section.actions.filter(a => a.completed).length;
                const total = section.actions.length;
                const percentage = total > 0 ? (completed / total) * 100 : 0;
                
                return (
                  <div key={idx} className="mb-4">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-300">{section.category}</span>
                      <span className="text-sm text-gray-400">{completed} / {total}</span>
                    </div>
                    <div className="bg-slate-700 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all"
                        style={{ width: percentage + '%' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'revenue' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/30">
              <h2 className="text-2xl font-bold mb-4">Revenue Projections</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-purple-500/30">
                      <th className="text-left p-2">Month</th>
                      <th className="text-right p-2">BLOXoffice</th>
                      <th className="text-right p-2">Filmhub</th>
                      <th className="text-right p-2">Total</th>
                      <th className="text-right p-2">Cumulative</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueProjections.map((row, i) => (
                      <tr key={i} className="border-b border-slate-700">
                        <td className="p-2">{row.month}</td>
                        <td className="text-right p-2">{formatNumber(row.bloxoffice)}</td>
                        <td className="text-right p-2">{formatNumber(row.filmhub)}</td>
                        <td className="text-right p-2 font-bold text-green-400">{formatNumber(row.total)}</td>
                        <td className="text-right p-2 font-bold text-blue-400">{formatNumber(cumulativeRevenue[i])}</td>
                      </tr>
                    ))}
                    <tr className="bg-purple-900/30 font-bold">
                      <td className="p-2">TOTAL</td>
                      <td className="text-right p-2">{formatNumber(revenueProjections.reduce((s, r) => s + r.bloxoffice, 0))}</td>
                      <td className="text-right p-2">{formatNumber(revenueProjections.reduce((s, r) => s + r.filmhub, 0))}</td>
                      <td className="text-right p-2 text-green-400">{formatNumber(revenueProjections.reduce((s, r) => s + r.total, 0))}</td>
                      <td className="text-right p-2 text-blue-400">{formatNumber(cumulativeRevenue[cumulativeRevenue.length - 1])}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* WHAT: AI Distribution Consultant tab — embedded agent chat */}
        {/* WHY: Filmmakers can get personalized distribution advice right from their marketing plan */}
        {activeTab === 'consultant' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/30">
              <div className="flex items-center gap-3 mb-4">
                <Bot className="w-6 h-6 text-purple-400" />
                <div>
                  <h2 className="text-2xl font-bold">Distribution Consultant</h2>
                  <p className="text-gray-400 text-sm">AI-powered indie film distribution expert — ask anything about getting your film to market</p>
                </div>
              </div>
              <DistributionConsultantChat />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeedOfDoubtPlan;