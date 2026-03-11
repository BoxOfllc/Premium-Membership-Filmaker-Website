/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AdminBloxofficeIntegration from './pages/AdminBloxofficeIntegration';
import AdminBloxofficeReport from './pages/AdminBloxofficeReport';
import AdminBloxofficeTest from './pages/AdminBloxofficeTest';
import AdminDashboard from './pages/AdminDashboard';
import AdminDashboardSettings from './pages/AdminDashboardSettings';
import AdminDocumentation from './pages/AdminDocumentation';
import AdminFans from './pages/AdminFans';
import AdminMarketingAssistant from './pages/AdminMarketingAssistant';
import AdminMedia from './pages/AdminMedia';
import AdminMerchandise from './pages/AdminMerchandise';
import AdminNewsletters from './pages/AdminNewsletters';
import AdminPublicist from './pages/AdminPublicist';
import AdminRevenueAnalytics from './pages/AdminRevenueAnalytics';
import AdminRoadmap from './pages/AdminRoadmap';
import AdminSEO from './pages/AdminSEO';
import AdminSettings from './pages/AdminSettings';
import AdminWaterfall from './pages/AdminWaterfall';
import BuyTicket from './pages/BuyTicket';
import Home from './pages/Home';
import MarketingPlan from './pages/MarketingPlan';
import Merchandise from './pages/Merchandise';
import VideoPlayer from './pages/VideoPlayer';
import WatchFilm from './pages/WatchFilm';
import WatchMovie from './pages/WatchMovie';
import AdminScreenings from './pages/AdminScreenings';
import Screenings from './pages/Screenings';
import PressKit from './pages/PressKit';
import AdminDripCampaigns from './pages/AdminDripCampaigns';
import AdminTrailers from './pages/AdminTrailers';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminBloxofficeIntegration": AdminBloxofficeIntegration,
    "AdminBloxofficeReport": AdminBloxofficeReport,
    "AdminBloxofficeTest": AdminBloxofficeTest,
    "AdminDashboard": AdminDashboard,
    "AdminDashboardSettings": AdminDashboardSettings,
    "AdminDocumentation": AdminDocumentation,
    "AdminFans": AdminFans,
    "AdminMarketingAssistant": AdminMarketingAssistant,
    "AdminMedia": AdminMedia,
    "AdminMerchandise": AdminMerchandise,
    "AdminNewsletters": AdminNewsletters,
    "AdminPublicist": AdminPublicist,
    "AdminRevenueAnalytics": AdminRevenueAnalytics,
    "AdminRoadmap": AdminRoadmap,
    "AdminSEO": AdminSEO,
    "AdminSettings": AdminSettings,
    "AdminWaterfall": AdminWaterfall,
    "BuyTicket": BuyTicket,
    "Home": Home,
    "MarketingPlan": MarketingPlan,
    "Merchandise": Merchandise,
    "VideoPlayer": VideoPlayer,
    "WatchFilm": WatchFilm,
    "WatchMovie": WatchMovie,
    "AdminScreenings": AdminScreenings,
    "Screenings": Screenings,
    "PressKit": PressKit,
    "AdminDripCampaigns": AdminDripCampaigns,
    "AdminTrailers": AdminTrailers,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};