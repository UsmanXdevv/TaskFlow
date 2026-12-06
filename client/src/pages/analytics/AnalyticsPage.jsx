import {
  useMemo,
} from "react";

import {
  motion,
} from "motion/react";

import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Target,
  TrendingUp,
  CircleDashed,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

import {
  format,
  subDays,
  startOfDay,
  isValid,
} from "date-fns";

import {
  useGetTasksQuery,
} from "../../features/tasks/taskApi";


// Palette-aligned chart colors
const STATUS_COLORS = {
  todo: "#909999",
  "in-progress": "#586666",
  completed: "#203232",
};

const PRIORITY_COLORS = {
  low: "#909999",
  medium: "#586666",
  high: "#dc2626",
};


function safeDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (
    !isValid(date) ||
    date.getUTCFullYear() > 9999
  ) {
    return null;
  }

  return date;
}


function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  delay = 0,
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 18,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.35,
        delay,
      }}
      className="rounded-2xl border border-[#c8cccc] bg-white p-5 shadow-sm transition hover:border-[#203232]/40 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#909999]">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-[#203232]">
            {value}
          </h3>
        </div>

        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: `${color}18`,
            color,
          }}
        >
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-4 text-xs text-[#909999]">
        {description}
      </p>
    </motion.div>
  );
}


function ChartCard({
  title,
  subtitle,
  children,
}) {
  return (
    <div className="rounded-2xl border border-[#c8cccc] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 border-b border-[#c8cccc] pb-4">
        <h2 className="text-base font-semibold text-[#203232]">
          {title}
        </h2>

        <p className="mt-1 text-xs text-[#909999]">
          {subtitle}
        </p>
      </div>

      {children}
    </div>
  );
}


function EmptyChart() {
  return (
    <div className="flex h-64 items-center justify-center text-sm text-[#909999]">
      Not enough task data to display this chart.
    </div>
  );
}


export default function AnalyticsPage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetTasksQuery();

  const tasks = useMemo(() => data?.data || [], [data]);

  const analytics = useMemo(() => {
    const now = new Date();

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
        !task.dueDate
      ) {
        return false;
      }

      const dueDate = safeDate(task.dueDate);

      return (
        dueDate &&
        startOfDay(dueDate) < startOfDay(now)
      );
    }).length;

    const completionRate = total
      ? Math.round((completed / total) * 100)
      : 0;

    const statusData = [
      {
        name: "To Do",
        value: todo,
        color: STATUS_COLORS.todo,
      },
      {
        name: "In Progress",
        value: inProgress,
        color: STATUS_COLORS["in-progress"],
      },
      {
        name: "Completed",
        value: completed,
        color: STATUS_COLORS.completed,
      },
    ];

    const priorityData = [
      {
        name: "Low",
        value: tasks.filter(
          (task) => task.priority === "low"
        ).length,
        color: PRIORITY_COLORS.low,
      },
      {
        name: "Medium",
        value: tasks.filter(
          (task) => task.priority === "medium"
        ).length,
        color: PRIORITY_COLORS.medium,
      },
      {
        name: "High",
        value: tasks.filter(
          (task) => task.priority === "high"
        ).length,
        color: PRIORITY_COLORS.high,
      },
    ];

    const weeklyData = Array.from(
      { length: 7 },
      (_, index) => {
        const day = startOfDay(
          subDays(now, 6 - index)
        );

        const dayKey = format(day, "yyyy-MM-dd");

        const created = tasks.filter((task) => {
          const date = safeDate(task.createdAt);

          return (
            date &&
            format(date, "yyyy-MM-dd") === dayKey
          );
        }).length;

        const completedCount = tasks.filter((task) => {
          if (task.status !== "completed") {
            return false;
          }

          const date = safeDate(task.completedAt);

          return (
            date &&
            format(date, "yyyy-MM-dd") === dayKey
          );
        }).length;

        return {
          day: format(day, "EEE"),
          created,
          completed: completedCount,
        };
      }
    );

    const recentTasks = [...tasks]
      .sort((a, b) => {
        return (
          new Date(b.updatedAt || b.createdAt) -
          new Date(a.updatedAt || a.createdAt)
        );
      })
      .slice(0, 5);

    return {
      total,
      completed,
      inProgress,
      todo,
      overdue,
      completionRate,
      statusData,
      priorityData,
      weeklyData,
      recentTasks,
    };
  }, [tasks]);


  if (isLoading) {
    return (
      <div className="flex min-h-72 items-center justify-center gap-3 text-[#586666]">
        <RefreshCw
          size={20}
          className="animate-spin text-[#203232]"
        />

        Loading analytics...
      </div>
    );
  }


  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle
          size={32}
          className="mx-auto text-red-500"
        />

        <h2 className="mt-4 text-lg font-semibold text-[#203232]">
          Unable to load analytics
        </h2>

        <p className="mt-2 text-sm text-[#586666]">
          Please check your connection and try again.
        </p>

        <button
          onClick={refetch}
          className="mt-5 rounded-xl bg-[#203232] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#586666]"
        >
          Try Again
        </button>
      </div>
    );
  }


  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 14,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
      }}
      className="space-y-7 px-4 py-6 sm:px-6 lg:px-8"
    >
      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-1 w-8 rounded-full bg-[#203232]" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#909999]">
              Workspace / Analytics
            </p>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-[#203232] sm:text-3xl">
            Productivity Analytics
          </h1>

          <p className="mt-2 text-sm text-[#586666]">
            Understand your task performance and productivity.
          </p>
        </div>

        <button
          onClick={refetch}
          disabled={isFetching}
          className="inline-flex items-center gap-2 rounded-xl border border-[#c8cccc] bg-white px-4 py-2.5 text-sm font-medium text-[#203232] shadow-sm transition hover:border-[#203232] hover:bg-[#f5f7f7] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={isFetching ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>


      {/* Overview Statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={analytics.total}
          description="All tasks in your workspace"
          icon={BarChart3}
          color="#203232"
          delay={0.05}
        />

        <StatCard
          title="Completed"
          value={analytics.completed}
          description="Successfully completed tasks"
          icon={CheckCircle2}
          color="#203232"
          delay={0.1}
        />

        <StatCard
          title="In Progress"
          value={analytics.inProgress}
          description="Tasks currently being worked on"
          icon={Clock3}
          color="#586666"
          delay={0.15}
        />

        <StatCard
          title="Overdue"
          value={analytics.overdue}
          description="Uncompleted tasks past their due date"
          icon={AlertCircle}
          color="#dc2626"
          delay={0.2}
        />
      </div>


      {/* Completion Rate */}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c8cccc] pb-4">
            <div>
              <h2 className="font-semibold text-[#203232]">
                Overall Completion Rate
              </h2>

              <p className="mt-1 text-xs text-[#909999]">
                Completed tasks compared with all tasks
              </p>
            </div>

            <Target
              size={23}
              className="text-[#203232]"
            />
          </div>

          <div className="mt-6 flex items-center gap-5">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full">
              <svg
                viewBox="0 0 120 120"
                className="h-full w-full -rotate-90"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-[#c8cccc]"
                />

                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="#203232"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 48}
                  strokeDashoffset={
                    2 *
                    Math.PI *
                    48 *
                    (1 - analytics.completionRate / 100)
                  }
                />
              </svg>

              <span className="absolute text-2xl font-bold text-[#203232]">
                {analytics.completionRate}%
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-2xl font-bold text-[#203232]">
                  {analytics.completed}
                </p>

                <p className="text-xs text-[#909999]">
                  Completed tasks
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold text-[#203232]">
                  {analytics.todo + analytics.inProgress}
                </p>

                <p className="text-xs text-[#909999]">
                  Remaining tasks
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#c8cccc] pb-4">
            <div className="rounded-xl bg-[#203232]/10 p-3 text-[#203232]">
              <TrendingUp size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-[#203232]">
                Task Overview
              </h2>

              <p className="text-xs text-[#909999]">
                Current distribution
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {analytics.statusData.map((item) => {
              const percentage = analytics.total
                ? Math.round(
                    (item.value / analytics.total) * 100
                  )
                : 0;

              return (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="text-[#586666]">
                      {item.name}
                    </span>

                    <span className="font-semibold text-[#203232]">
                      {item.value} ({percentage}%)
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#f5f7f7]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>


      {/* Weekly Productivity */}

      <ChartCard
        title="Weekly Productivity"
        subtitle="Tasks created and completed over the last seven days"
      >
        {analytics.total === 0 ? (
          <EmptyChart />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <AreaChart data={analytics.weeklyData}>
                <defs>
                  <linearGradient
                    id="createdGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#203232"
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="95%"
                      stopColor="#203232"
                      stopOpacity={0}
                    />
                  </linearGradient>

                  <linearGradient
                    id="completedGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#586666"
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="95%"
                      stopColor="#586666"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#c8cccc"
                  strokeOpacity={0.5}
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  stroke="#909999"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#909999"
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #c8cccc",
                    borderRadius: "12px",
                    color: "#203232",
                    boxShadow: "0 4px 12px rgba(32, 50, 50, 0.08)",
                  }}
                  labelStyle={{
                    color: "#203232",
                    fontWeight: 600,
                  }}
                  itemStyle={{
                    color: "#586666",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#203232"
                  fill="url(#createdGradient)"
                  strokeWidth={2}
                />

                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#586666"
                  fill="url(#completedGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>


      {/* Status and Priority Charts */}

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard
          title="Task Status Distribution"
          subtitle="Breakdown of tasks by current status"
        >
          {analytics.total === 0 ? (
            <EmptyChart />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={analytics.statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {analytics.statusData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #c8cccc",
                      borderRadius: "12px",
                      color: "#203232",
                      boxShadow: "0 4px 12px rgba(32, 50, 50, 0.08)",
                    }}
                    labelStyle={{
                      color: "#203232",
                      fontWeight: 600,
                    }}
                    itemStyle={{
                      color: "#586666",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-3 flex flex-wrap justify-center gap-4">
            {analytics.statusData.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 text-xs font-medium text-[#586666]"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                {item.name}
              </div>
            ))}
          </div>
        </ChartCard>


        <ChartCard
          title="Priority Distribution"
          subtitle="Understand how your tasks are prioritized"
        >
          {analytics.total === 0 ? (
            <EmptyChart />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={analytics.priorityData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -20,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#c8cccc"
                    strokeOpacity={0.5}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#909999"
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    stroke="#909999"
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #c8cccc",
                      borderRadius: "12px",
                      color: "#203232",
                      boxShadow: "0 4px 12px rgba(32, 50, 50, 0.08)",
                    }}
                    labelStyle={{
                      color: "#203232",
                      fontWeight: 600,
                    }}
                    itemStyle={{
                      color: "#586666",
                    }}
                    cursor={{ fill: "#f5f7f7" }}
                  />

                  <Bar
                    dataKey="value"
                    name="Tasks"
                    radius={[7, 7, 0, 0]}
                  >
                    {analytics.priorityData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>


      {/* Recently Updated Tasks */}

      <div className="overflow-hidden rounded-2xl border border-[#c8cccc] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#c8cccc] p-5">
          <div>
            <h2 className="font-semibold text-[#203232]">
              Recently Updated Tasks
            </h2>

            <p className="mt-1 text-xs text-[#909999]">
              Your five most recently updated tasks
            </p>
          </div>

          <Activity
            size={21}
            className="text-[#203232]"
          />
        </div>

        {analytics.recentTasks.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#909999]">
            No tasks available yet.
          </div>
        ) : (
          <div className="divide-y divide-[#c8cccc]/60">
            {analytics.recentTasks.map((task) => {
              const statusColor =
                STATUS_COLORS[task.status] ||
                STATUS_COLORS.todo;

              return (
                <div
                  key={task._id}
                  className="flex flex-wrap items-center justify-between gap-3 p-5 transition hover:bg-[#f5f7f7]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="rounded-xl p-2"
                      style={{
                        backgroundColor: `${statusColor}18`,
                        color: statusColor,
                      }}
                    >
                      {task.status === "completed" ? (
                        <CheckCircle2 size={17} />
                      ) : task.status === "in-progress" ? (
                        <Clock3 size={17} />
                      ) : (
                        <CircleDashed size={17} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#203232]">
                        {task.title}
                      </p>

                      <p className="mt-1 text-xs capitalize text-[#909999]">
                        {task.status?.replace("-", " ") || "To Do"}
                      </p>
                    </div>
                  </div>

                  <span
                    className="rounded-full border px-3 py-1 text-xs font-medium capitalize"
                    style={{
                      borderColor: `${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium}40`,
                      color:
                        PRIORITY_COLORS[task.priority] ||
                        PRIORITY_COLORS.medium,
                    }}
                  >
                    {task.priority || "medium"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
