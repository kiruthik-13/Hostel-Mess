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
      <div className="flex min-h-screen items-center justify-center bg-paper text-ink">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1e3452] text-white">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2 text-sm text-ink/60">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading portal...</span>
          </div>
        </div>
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
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />
      <div className="lg:pl-64">
        <main className="min-h-[calc(100vh-3.5rem)]">
          <Page key={activePage} />
        </main>
        <footer className="border-t border-ink/10 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 text-xs text-ink/45 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium text-ink/60">Hostel Mess Portal</p>
            <p>Menu, feedback, and ratings for the hostel mess.</p>
          </div>
        </footer>
      </div>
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
