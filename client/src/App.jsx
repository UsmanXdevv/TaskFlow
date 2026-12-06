
import { useState, lazy, Suspense } from "react";

import {
  Routes,
  Route,
  Navigate,
} from "react-router";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";

import CreateTaskModal from "./features/tasks/CreateTaskModal";

import ProtectedRoute from "./features/auth/ProtectedRoute";
import GuestRoute from "./features/auth/GuestRoute";
import AuthInitializer from "./features/auth/AuthInitializer";

const DashboardPage = lazy(() =>
  import("./pages/dashboard/DashboardPage")
);

const MyTasksPage = lazy(() =>
  import("./pages/tasks/MyTasksPage")
);

const TaskDetailsPage = lazy(() =>
  import("./pages/tasks/TaskDetailsPage")
);

const KanbanPage = lazy(() =>
  import("./pages/tasks/KanbanPage")
);

const AnalyticsPage = lazy(() =>
  import("./pages/analytics/AnalyticsPage")
);

const SettingsPage = lazy(() =>
  import("./pages/settings/SettingsPage")
);

const ProjectsPage = lazy(() =>
  import("./pages/projects/ProjectsPage")
);

const ProjectDetailsPage = lazy(() =>
  import("./pages/projects/ProjectDetailsPage")
);

const ActivityCenterPage = lazy(() =>
  import("./pages/notifications/ActivityCenterPage")
);

const LoginPage = lazy(() =>
  import("./pages/auth/LoginPage")
);

const RegisterPage = lazy(() =>
  import("./pages/auth/RegisterPage")
);

function PageLoader({ fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 ${
        fullScreen ? "min-h-screen" : "min-h-[60vh]"
      }`}
    >
      <div
        aria-hidden="true"
        className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#c8cccc] border-t-[#203232]"
      />

      <p className="text-sm font-medium text-[#586666]">
        Loading workspace...
      </p>
    </div>
  );
}

function WorkspaceLayout() {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [createTaskOpen, setCreateTaskOpen] =
    useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          onCreateTask={() => setCreateTaskOpen(true)}
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route
                path="/"
                element={
                  <Navigate to="/dashboard" replace />
                }
              />

              <Route
                path="/dashboard"
                element={<DashboardPage />}
              />

              <Route
                path="/tasks"
                element={<MyTasksPage />}
              />

              <Route
                path="/tasks/:taskId"
                element={<TaskDetailsPage />}
              />

              <Route
                path="/kanban"
                element={<KanbanPage />}
              />

              <Route
                path="/projects"
                element={<ProjectsPage />}
              />

              <Route
                path="/projects/:projectId"
                element={<ProjectDetailsPage />}
              />

              <Route
                path="/analytics"
                element={<AnalyticsPage />}
              />

              <Route
                path="/activity"
                element={<ActivityCenterPage />}
              />

              <Route
                path="/settings"
                element={<SettingsPage />}
              />

              <Route
                path="*"
                element={
                  <Navigate to="/dashboard" replace />
                }
              />
            </Routes>
          </Suspense>
        </main>
      </div>

      <CreateTaskModal
        open={createTaskOpen}
        onClose={() => setCreateTaskOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthInitializer>
      <Suspense fallback={<PageLoader fullScreen />}>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />

          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />

          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <WorkspaceLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </AuthInitializer>
  );
}
