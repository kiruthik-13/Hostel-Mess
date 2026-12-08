import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import Navbar from './components/Navbar';
import ToastViewport from './components/Toast';
import MenuPage from './pages/MenuPage';
import FeedbackPage from './pages/FeedbackPage';
import AnalyticsPage from './pages/AnalyticsPage';
import { Loader2, UtensilsCrossed } from 'lucide-react';

const PAGES = {
  menu: MenuPage,
  feedback: FeedbackPage,
  analytics: AnalyticsPage,
};

function Shell() {
  const { currentUser, activePage, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper text-ink">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal text-white shadow-lift animate-float">
          <UtensilsCrossed className="h-6 w-6" />
        </div>
        <Loader2 className="h-6 w-6 animate-spin text-royal" />
        <p className="text-sm font-semibold text-ink/50">Connecting to the mess…</p>
        <ToastViewport />
      </div>
    );
  }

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
        <Page key={activePage} />
      </main>
      <footer className="border-t border-ink/10 bg-white/60 dark:bg-white/5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-ink/50 sm:flex-row sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 font-semibold text-ink/70">
            <UtensilsCrossed className="h-4 w-4 text-royal" />
            Hostel Mess Feedback &amp; Menu Portal
          </p>
          <p>
            Live via <code className="font-bold text-royal">Cloud Firestore</code> +{' '}
            <code className="font-bold text-royal">Firebase Auth</code>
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
