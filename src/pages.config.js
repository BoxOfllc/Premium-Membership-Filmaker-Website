import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import AdminMedia from './pages/AdminMedia';
import AdminFans from './pages/AdminFans';
import AdminNewsletters from './pages/AdminNewsletters';
import AdminSettings from './pages/AdminSettings';
import AdminPublicist from './pages/AdminPublicist';
import AdminRoadmap from './pages/AdminRoadmap';
import AdminRevenueAnalytics from './pages/AdminRevenueAnalytics';
import AdminSEO from './pages/AdminSEO';
import AdminMarketingAssistant from './pages/AdminMarketingAssistant';


export const PAGES = {
    "Home": Home,
    "AdminDashboard": AdminDashboard,
    "AdminMedia": AdminMedia,
    "AdminFans": AdminFans,
    "AdminNewsletters": AdminNewsletters,
    "AdminSettings": AdminSettings,
    "AdminPublicist": AdminPublicist,
    "AdminRoadmap": AdminRoadmap,
    "AdminRevenueAnalytics": AdminRevenueAnalytics,
    "AdminSEO": AdminSEO,
    "AdminMarketingAssistant": AdminMarketingAssistant,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};