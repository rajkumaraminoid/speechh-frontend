import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const ClientsPage = lazy(() => import('../pages/ClientsPage'));
const ClientDetailPage = lazy(() => import('../pages/ClientDetailPage'));
const CasesPage = lazy(() => import('../pages/CasesPage'));
const CaseDetailPage = lazy(() => import('../pages/CaseDetailPage'));
const RecordingStudioPage = lazy(() => import('../pages/RecordingStudioPage'));
const RecordingLibraryPage = lazy(() => import('../pages/RecordingLibraryPage'));
const TranscriptionsPage = lazy(() => import('../pages/TranscriptionsPage'));
const SpeakersPage = lazy(() => import('../pages/SpeakersPage'));
const AIIntelligencePage = lazy(() => import('../pages/AIIntelligencePage'));
const SmartNotesPage = lazy(() => import('../pages/SmartNotesPage'));
const ApprovalPage = lazy(() => import('../pages/ApprovalPage'));
const TasksPage = lazy(() => import('../pages/TasksPage'));
const HistoryPage = lazy(() => import('../pages/HistoryPage'));
const GlobalSearchPage = lazy(() => import('../pages/GlobalSearchPage'));
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading…</div>}>
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="clients/:id" element={<ClientDetailPage />} />
        <Route path="cases" element={<CasesPage />} />
        <Route path="cases/:id" element={<CaseDetailPage />} />
        <Route path="studio" element={<RecordingStudioPage />} />
        <Route path="live" element={<Navigate to="/studio?view=live" replace />} />
        <Route path="recordings" element={<RecordingLibraryPage />} />
        <Route path="transcriptions" element={<TranscriptionsPage />} />
        <Route path="speakers" element={<SpeakersPage />} />
        <Route path="ai-intelligence" element={<AIIntelligencePage />} />
        <Route path="notes" element={<SmartNotesPage />} />
        <Route path="approval" element={<ApprovalPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="search" element={<GlobalSearchPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
