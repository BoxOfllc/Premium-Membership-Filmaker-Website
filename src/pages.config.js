import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import AdminMedia from './pages/AdminMedia';
import AdminFans from './pages/AdminFans';
import AdminNewsletters from './pages/AdminNewsletters';
import AdminSettings from './pages/AdminSettings';


export const PAGES = {
    "Home": Home,
    "AdminDashboard": AdminDashboard,
    "AdminMedia": AdminMedia,
    "AdminFans": AdminFans,
    "AdminNewsletters": AdminNewsletters,
    "AdminSettings": AdminSettings,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};