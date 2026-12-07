import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import Navbar from './components/Navbar';
import ToastViewport from './components/Toast';
import MenuPage from './pages/MenuPage';
import FeedbackPage from './pages/FeedbackPage';
import AnalyticsPage from './pages/AnalyticsPage';
import { UtensilsCrossed } from 'lucide-react';

const PAGES = {
  menu: MenuPage,
  feedback: FeedbackPage,
  analytics: AnalyticsPage,
};

function Shell() {
  const { currentUser, activePage } = useApp();

  if (!currentUser) {
    return (
      <>
        <Login />
        <ToastViewport />
      </>
    );
  }

  const Page = PAGES[activePage] || MenuPage;

  return (
    <div className="min-h-screen text-ink">
      <Navbar />
      <main className="pb-16">
        <Page />
      </main>
      <footer className="border-t border-ink/10 bg-white/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-ink/50 sm:flex-row sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 font-semibold text-ink/70">
            <UtensilsCrossed className="h-4 w-4 text-royal" />
            Hostel Mess Feedback &amp; Menu Portal
          </p>
          <p>
            Live across tabs via <code className="font-bold text-royal">localStorage</code> +{' '}
            <code className="font-bold text-royal">BroadcastChannel</code>
          </p>
        </div>
      </footer>
      <ToastViewport />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
