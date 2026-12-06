import { useMemo } from "react";

import { motion } from "motion/react";

import {
  CheckCircle2,
  Clock3,
  ListTodo,
  AlertCircle,
  ArrowUpRight,
  Target,
  RefreshCw,
} from "lucide-react";

import StatCard from "./StatCard";
import ProductivityChart from "./ProductivityChart";
import TaskList from "./TaskList";
import Card from "../../components/ui/Card";

import { useGetTasksQuery } from "../../features/tasks/taskApi";

// Get a dynamic greeting based on the current time
const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

// Safely parse a date
const isValidDate = (value) => {
  if (!value) return false;

  const date = new Date(value);

  return !Number.isNaN(date.getTime());
};

export default function DashboardPage() {
  // Fetch real tasks from MongoDB
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTasksQuery();

  // Extract tasks from API response
  const tasks = useMemo(() => data?.data || [], [data]);

  // Calculate live dashboard statistics
  const statistics = useMemo(() => {
    const now = new Date();

    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const total = tasks.length;

    const completed = tasks.filter(
      (task) => task.status === "completed"
    ).length;

    const inProgress = tasks.filter(
      (task) => task.status === "in-progress"
    ).length;

    const todo = tasks.filter(
      (task) => task.status === "todo"
    ).length;

    const overdue = tasks.filter((task) => {
      if (
        task.status === "completed" ||
        !isValidDate(task.dueDate)
      ) {
        return false;
      }

      const dueDate = new Date(task.dueDate);

      return dueDate < today;
    }).length;

    const completionRate =
      total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    return {
      total,
      completed,
      inProgress,
      todo,
      overdue,
      completionRate,
    };
  }, [tasks]);

  // Dashboard statistics cards
  const statCards = [
    {
      title: "Total Tasks",
      value: String(statistics.total),
      change: "Live",
      description: "tasks in workspace",
      icon: ListTodo,
      color: "slate",
    },
    {
      title: "Completed",
      value: String(statistics.completed),
      change: `${statistics.completionRate}%`,
      description: "overall completion",
      icon: CheckCircle2,
      color: "teal",
    },
    {
      title: "In Progress",
      value: String(statistics.inProgress),
      change: "Active",
      description: "tasks right now",
      icon: Clock3,
      color: "gray",
    },
    {
      title: "Overdue",
      value: String(statistics.overdue),
      change:
        statistics.overdue > 0
          ? "Needs attention"
          : "All clear",
      description: "unfinished overdue tasks",
      icon: AlertCircle,
      color: "muted",
    },
  ];

  // Current date
  const currentDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8">

      {/* Welcome Section */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col justify-between gap-5 rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-block h-1 w-8 rounded-full bg-[#203232]" />
            <p className="text-xs font-medium uppercase tracking-wider text-[#909999]">
              {currentDate}
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#203232] sm:text-3xl">
            {getGreeting()}
            <span className="ml-2">👋</span>
          </h1>

          <p className="text-sm text-[#586666]">
            Here's what's happening with your workspace today.
          </p>
        </div>

        <div className="flex items-center gap-3 border-t border-[#c8cccc] pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#586666]">
            <span
              className={`h-2 w-2 rounded-full ${
                isError
                  ? "bg-red-400"
                  : "bg-emerald-500"
              }`}
            />

            {isError
              ? "Connection issue"
              : "Workspace connected"}
          </div>

          <button
            type="button"
            onClick={refetch}
            disabled={isFetching}
            aria-label="Refresh dashboard"
            className="rounded-lg border border-[#c8cccc] bg-white p-2 text-[#586666] transition hover:border-[#203232] hover:text-[#203232] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
          </button>
        </div>
      </motion.section>

      {/* Loading State */}
      {isLoading && (
        <div className="flex min-h-32 items-center justify-center gap-3 rounded-2xl border border-[#c8cccc] bg-white text-sm text-[#586666] shadow-sm">
          <RefreshCw size={20} className="animate-spin text-[#203232]" />
          Loading dashboard data...
        </div>
      )}

      {/* API Error */}
      {isError && !isLoading && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle
            size={32}
            className="mx-auto text-red-500"
          />

          <p className="mt-3 font-semibold text-[#203232]">
            Unable to load dashboard data
          </p>

          <p className="mt-1 text-sm text-[#586666]">
            Please check your backend connection and try again.
          </p>

          <button
            type="button"
            onClick={refetch}
            className="mt-4 rounded-xl bg-[#203232] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#586666]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Live Statistics */}
      {!isLoading && !isError && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat, index) => (
            <StatCard
              key={stat.title}
              {...stat}
              delay={index * 0.08}
            />
          ))}
        </section>
      )}

      {/* Charts and Productivity */}
      {!isLoading && !isError && (
        <section className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-3">

          {/* Productivity Chart */}
          <div className="xl:col-span-2">
            <ProductivityChart />
          </div>

          {/* Completion Rate */}
          <Card className="flex h-full flex-col justify-between rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-[#203232]">
                    Completion Rate
                  </h3>

                  <p className="mt-1 text-xs text-[#909999]">
                    Overall task progress
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#203232]/10 text-[#203232]">
                  <Target size={21} />
                </div>
              </div>

              <div className="my-8 flex items-center justify-center">
                <div
                  className="relative flex h-44 w-44 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#203232 0% ${statistics.completionRate}%, #c8cccc ${statistics.completionRate}% 100%)`,
                  }}
                >
                  <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-4xl font-bold text-[#203232]">
                      {statistics.completionRate}%
                    </span>

                    <span className="mt-1 text-xs text-[#909999]">
                      Completed
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between border-t border-[#c8cccc] pt-3 text-sm">
                <span className="text-[#586666]">
                  Completed tasks
                </span>

                <span className="font-semibold text-[#203232]">
                  {statistics.completed} / {statistics.total}
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-[#c8cccc] bg-[#f5f7f7] p-3">
              <div className="flex items-center gap-2 text-[#203232]">
                <ArrowUpRight size={17} />

                <span className="text-sm font-semibold">
                  {statistics.completionRate >= 75
                    ? "Great progress!"
                    : statistics.total === 0
                      ? "Ready to get started?"
                      : "Keep moving forward!"}
                </span>
              </div>

              <p className="mt-1 text-xs leading-5 text-[#586666]">
                {statistics.total === 0
                  ? "Create your first task to start tracking productivity."
                  : `${statistics.todo} tasks waiting and ${statistics.inProgress} currently in progress.`}
              </p>
            </div>
          </Card>
        </section>
      )}

      {/* Upcoming Tasks */}
      {!isLoading && !isError && (
        <section>
          <TaskList />
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-[#c8cccc] pt-5 text-center text-xs text-[#909999]">
        TaskFlow Workspace · Built for better productivity
      </footer>

    </div>
  );
}
