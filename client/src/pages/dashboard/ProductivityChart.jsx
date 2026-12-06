import { useMemo } from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import Card from "../../components/ui/Card";
import { useGetTasksQuery } from "../../features/tasks/taskApi";

// Format a date as YYYY-MM-DD using local time.
const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Generate productivity data for the last seven days.
const generateChartData = (tasks) => {
  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);

    date.setDate(today.getDate() - i);

    const dateKey = getDateKey(date);

    // Count tasks created on this date.
    const created = tasks.filter((task) => {
      if (!task.createdAt) {
        return false;
      }

      const taskDate = new Date(task.createdAt);

      return (
        !Number.isNaN(taskDate.getTime()) &&
        getDateKey(taskDate) === dateKey
      );
    }).length;

    // Count tasks completed on this date.
    // completedAt is now the actual completion timestamp.
    const completed = tasks.filter((task) => {
      if (
        task.status !== "completed" ||
        !task.completedAt
      ) {
        return false;
      }

      const completionDate = new Date(task.completedAt);

      return (
        !Number.isNaN(completionDate.getTime()) &&
        getDateKey(completionDate) === dateKey
      );
    }).length;

    days.push({
      day: new Intl.DateTimeFormat("en", {
        weekday: "short",
      }).format(date),

      created,
      completed,
    });
  }

  return days;
};

export default function ProductivityChart() {
  // Fetch tasks from the existing RTK Query cache.
  const {
    data,
    isLoading,
    isError,
  } = useGetTasksQuery();

  const tasks = useMemo(() => data?.data || [], [data]);

  // Recalculate chart data when tasks change.
  const chartData = useMemo(
    () => generateChartData(tasks),
    [tasks]
  );

  const hasActivity = chartData.some(
    (day) => day.created > 0 || day.completed > 0
  );

  return (
    <Card className="rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-sm">

      {/* Chart Heading */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#c8cccc] pb-4">

        <div>
          <h3 className="font-semibold text-[#203232]">
            Productivity Overview
          </h3>

          <p className="mt-1 text-xs text-[#909999]">
            Your actual task activity over the last 7 days
          </p>
        </div>

        {/* Chart Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs">

          <span className="flex items-center gap-2 font-medium text-[#586666]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#909999]" />
            Created
          </span>

          <span className="flex items-center gap-2 font-medium text-[#586666]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#203232]" />
            Completed
          </span>

        </div>

      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex h-64 items-center justify-center gap-3 text-sm text-[#586666]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#203232] border-t-transparent" />

          Loading productivity data...
        </div>
      )}

      {/* Error State */}
      {isError && !isLoading && (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <p className="font-medium text-[#203232]">
            Unable to load chart data
          </p>

          <p className="mt-2 text-xs text-[#909999]">
            Please check your backend connection.
          </p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && !hasActivity && (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <p className="font-medium text-[#203232]">
            No activity yet
          </p>

          <p className="mt-2 text-xs text-[#909999]">
            Create or complete tasks to see your productivity chart.
          </p>
        </div>
      )}

      {/* Productivity Area Chart */}
      {!isLoading && !isError && hasActivity && (
        <>
          <div className="h-64 w-full">

            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{
                  top: 5,
                  right: 5,
                  left: -20,
                  bottom: 0,
                }}
              >
                <defs>
                  <linearGradient
                    id="completedGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#203232"
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="95%"
                      stopColor="#203232"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#c8cccc"
                  strokeOpacity={0.5}
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#909999",
                    fontSize: 12,
                  }}
                  dy={10}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#909999",
                    fontSize: 11,
                  }}
                />

                <Tooltip
                  contentStyle={{
                    background: "#ffffff",
                    border: "1px solid #c8cccc",
                    borderRadius: "12px",
                    color: "#203232",
                    boxShadow: "0 4px 12px rgba(32, 50, 50, 0.08)",
                  }}
                  labelStyle={{
                    color: "#203232",
                    fontWeight: 600,
                    marginBottom: "6px",
                  }}
                  itemStyle={{
                    color: "#586666",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#909999"
                  strokeWidth={2}
                  fill="transparent"
                />

                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#203232"
                  strokeWidth={3}
                  fill="url(#completedGradient)"
                />

              </AreaChart>
            </ResponsiveContainer>

          </div>

          <p className="mt-3 text-[11px] text-[#909999]">
            Completed tasks are grouped by their actual completion date.
          </p>
        </>
      )}

    </Card>
  );
}
