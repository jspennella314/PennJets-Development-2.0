import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Header from './components/layout/Header/Header';
import Footer from './components/layout/Footer/Footer';
import Home from './components/pages/Home/Home';
import About from './components/pages/About/About';
import AircraftListing from './components/pages/AircraftListing/AircraftListing';
import Contact from './components/pages/Contact/Contact';
import BlogList from './components/pages/Blog/BlogList';
import BlogArticle from './components/pages/Blog/BlogArticle';
import PennShare from './components/pages/PennShare/PennShare';
import Charter from './components/pages/Charter/Charter';
import { Membership } from './components/pages/Waitlist/Waitlist';
import EmptyLegs from './components/pages/EmptyLegs/EmptyLegs';
import Consulting from './components/pages/Consulting/Consulting';
import NotFound from './components/pages/NotFound/NotFound';
import PrivacyPolicy from './components/pages/Legal/PrivacyPolicy';
import TermsOfService from './components/pages/Legal/TermsOfService';
import CookiePolicy from './components/pages/Legal/CookiePolicy';
import Compliance from './components/pages/Legal/Compliance';
import ScrollToTop from './components/common/ScrollToTop/ScrollToTop';
import PageMeta from './components/common/PageMeta/PageMeta';
import StickyContactBar from './components/common/StickyContactBar/StickyContactBar';

// /buy and /sell to Consulting with the query string and hash kept, so a
// /buy?model=... link still fills the request (WO-4.76 B). Each lands on its
// own section unless the address has its own hash (WO-4.80).
function ToConsulting({ section = '' }) {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: '/consulting', search, hash: hash || section }} replace />;
}

function App() {
  return (
    <HelmetProvider>
      <Router>
        <PageMeta />
        <ScrollToTop />
        <div className="min-h-screen flex flex-col">
          <Header />
          {/* The sticky bar's measured height (75 px at 390 since its labels went
              to 16 px in WO-4.63; 71 before) plus the safe-area
              inset. WO-4.49. */}
          <main className="flex-1 pb-[calc(76px+env(safe-area-inset-bottom))]">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              {/* The Services page is removed; its content lives on Buy, Sell,
                  Consulting and Charter (Joseph, 2026-10-21). Old links, anchors
                  included, land on the home tiles. WO-4.53. */}
              <Route path="/services" element={<Navigate to="/#paths" replace />} />
              {/* /aircraft: Recent Inquiries and Penn Jets Picks, in the menu
                  under Consulting since WO-4.80 (was footer only). WO-4.52.
                  A listing's own page sends buyers to Consulting (Buy is gone, WO-4.76 B) until a
                  listing exists (Joseph, 2026-10-20); AircraftDetail stays in
                  src/ for that day. WO-4.49. */}
              <Route path="/aircraft" element={<AircraftListing />} />
              <Route path="/aircraft/:id" element={<Navigate to="/consulting" replace />} />
              <Route path="/pennshare" element={<PennShare />} />
              <Route path="/charter" element={<Charter />} />
              {/* "Coming soon" holding pages with a waitlist (Joseph, WO-4.76 C). */}
              <Route path="/membership" element={<Membership />} />
              <Route path="/empty-legs" element={<EmptyLegs />} />
              {/* The Buy and Sell pages are removed (Joseph, 2026-12-17): Penn Jets
                  helps clients buy and sell through Consulting. Old links land
                  there, the query string kept (?model= fills the request).
                  WO-4.76 B. */}
              <Route path="/buy" element={<ToConsulting section="#buy" />} />
              <Route path="/sell" element={<ToConsulting section="#sell" />} />
              <Route path="/consulting" element={<Consulting />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<BlogList />} />
              <Route path="/blog/:slug" element={<BlogArticle />} />
              {/* The image library page is removed (Joseph, Round 7 plan,
                  decision 6). Old links land on the home page; the pictures
                  under /images/Gallery/ stay, Market Notes use them. WO-4.63. */}
              <Route path="/gallery" element={<Navigate to="/" replace />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/cookie-policy" element={<CookiePolicy />} />
              <Route path="/compliance" element={<Compliance />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
          <StickyContactBar />
        </div>
      </Router>
    </HelmetProvider>
  );
}

export default App;