import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db, storageMode } from "./db/db";
import { NavBar } from "./components/NavBar";
import { Day7MiniPageModal } from "./components/Day7MiniPageModal";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { PageScreen } from "./screens/PageScreen";
import { Settings } from "./screens/Settings";
import { Onboarding } from "./screens/Onboarding";
import { useReminderScheduler } from "./hooks/useReminderScheduler";

function LoadingScreen({ stuck }: { stuck: boolean }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      {!stuck && <p className="text-sm text-ink/40">Loading…</p>}
      {stuck && (
        <>
          <p className="text-sm font-medium text-ink">Still loading…</p>
          <p className="text-xs text-ink/50">This is taking longer than expected. Try reloading the page.</p>
        </>
      )}
    </div>
  );
}

function MemoryModeBanner() {
  if (storageMode !== "memory") return null;
  return (
    <div className="fixed inset-x-0 top-0 z-30 bg-accent px-4 py-1.5 text-center text-xs text-paper">
      Local storage is blocked here, so nothing will save after this tab closes. Open in a regular,
      unmanaged browser profile to keep your entries.
    </div>
  );
}

function AppShell() {
  useReminderScheduler();

  const [stuck, setStuck] = useState(false);

  const settingsRow = useLiveQuery(() => db.settings.get("settings"), []);
  const habitCount = useLiveQuery(() => db.habits.count(), []);
  const loading = settingsRow === undefined || habitCount === undefined;

  useEffect(() => {
    if (!loading) {
      setStuck(false);
      return;
    }
    const timer = setTimeout(() => setStuck(true), 4000);
    return () => clearTimeout(timer);
  }, [loading]);

  if (loading) return <LoadingScreen stuck={stuck} />;

  const needsOnboarding = !settingsRow.onboardedAt && habitCount === 0;

  if (needsOnboarding) {
    return (
      <>
        <MemoryModeBanner />
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="*" element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <MemoryModeBanner />
      <Routes>
        <Route path="/" element={<PageScreen />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <NavBar />
      <Day7MiniPageModal />
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
