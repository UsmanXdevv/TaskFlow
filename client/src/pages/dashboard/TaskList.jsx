
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  CalendarDays,
  Circle,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  ListTodo,
  AlertCircle,
} from "lucide-react";

import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import {
  useGetTasksQuery,
  useUpdateTaskMutation,
}  from "../../features/tasks/taskApi";

const priorityVariants = {
  high: "danger",
  medium: "warning",
  low: "success",
};

const formatDate = (dateValue) => {
  if (!dateValue) return "No due date";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Invalid date";
  if (date.getUTCFullYear() > 9999) return "Invalid date";

  const today = new Date();
  const tomorrow = new Date();

  today.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const taskDate = new Date(date);
  taskDate.setHours(0, 0, 0, 0);

  if (taskDate.getTime() === today.getTime()) return "Today";
  if (taskDate.getTime() === tomorrow.getTime()) return "Tomorrow";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
};

export default function TaskList() {
  const [actionError, setActionError] = useState("");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useGetTasksQuery();

  const [updateTask, { isLoading: isUpdating }] =
    useUpdateTaskMutation();

  const tasks = useMemo(() => {
    const taskData = data?.data || [];

    return [...taskData]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 5);
  }, [data]);

  const handleToggleComplete = async (task) => {
    if (isUpdating) return;

    setActionError("");

    const nextStatus =
      task.status === "completed" ? "todo" : "completed";

    try {
      await updateTask({
        id: task._id,
        status: nextStatus,
      }).unwrap();
    } catch (err) {
      setActionError(
        err?.data?.message ||
          "Unable to update task status. Please try again."
      );
    }
  };

  return (
    <Card
      className="
        rounded-2xl border border-[#c8cccc]
        bg-white p-5 shadow-sm
      "
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ListTodo size={19} className="text-[#203232]" />

            <h2 className="text-lg font-semibold text-[#203232]">
              Recent Tasks
            </h2>
          </div>

          <p className="mt-1 text-xs text-[#586666]">
            Your latest created tasks and deadlines
          </p>
        </div>

        <Link
          to="/tasks"
          className="
            inline-flex items-center gap-1 rounded-lg
            px-3 py-2 text-sm font-medium text-[#203232]
            transition-colors hover:bg-[#f5f7f7]
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-[#203232]
          "
        >
          View all
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {actionError && (
        <div
          role="alert"
          className="
            mb-4 flex items-start gap-2 rounded-xl
            border border-red-200 bg-red-50 p-3
            text-sm text-red-700
          "
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {isLoading ? (
        <div
          className="flex flex-col items-center justify-center py-12"
          role="status"
        >
          <RefreshCw
            size={24}
            className="animate-spin text-[#586666]"
          />

          <p className="mt-3 text-sm text-[#586666]">
            Loading recent tasks...
          </p>
        </div>
      ) : isError ? (
        <div className="py-10 text-center">
          <AlertCircle
            size={30}
            className="mx-auto text-red-500"
          />

          <p className="mt-3 text-sm font-medium text-[#203232]">
            Unable to load tasks
          </p>

          <p className="mt-1 text-xs text-[#586666]">
            {error?.data?.message || "Please check your connection."}
          </p>

          <button
            type="button"
            onClick={refetch}
            className="
              mt-4 inline-flex items-center gap-2 rounded-lg
              bg-[#203232] px-4 py-2 text-sm font-medium
              text-white transition-colors hover:bg-[#586666]
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-[#203232]
              focus-visible:ring-offset-2
            "
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="py-10 text-center">
          <ListTodo
            size={32}
            className="mx-auto text-[#909999]"
          />

          <p className="mt-3 text-sm font-medium text-[#203232]">
            No tasks yet
          </p>

          <p className="mt-1 text-xs text-[#586666]">
            Create your first task to see it here.
          </p>

          <Link
            to="/tasks"
            className="
              mt-4 inline-flex rounded-lg bg-[#203232]
              px-4 py-2 text-sm font-medium text-white
              transition-colors hover:bg-[#586666]
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-[#203232]
              focus-visible:ring-offset-2
            "
          >
            Create a task
          </Link>
        </div>
      ) : (
        <div className="space-y-2" aria-busy={isFetching}>
          <AnimatePresence mode="popLayout">
            {tasks.map((task, index) => {
              const completed = task.status === "completed";

              return (
                <motion.div
                  key={task._id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, delay: index * 0.04 }}
                  className="
                    group flex items-center gap-3 rounded-xl
                    border border-transparent p-3
                    transition-colors hover:border-[#c8cccc]
                    hover:bg-[#f5f7f7]
                  "
                >
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(task)}
                    disabled={isUpdating}
                    aria-label={
                      completed
                        ? `Mark ${task.title} as incomplete`
                        : `Mark ${task.title} as complete`
                    }
                    title={
                      completed
                        ? "Mark as incomplete"
                        : "Mark as complete"
                    }
                    className="
                      shrink-0 rounded-full text-[#909999]
                      transition-colors hover:text-[#203232]
                      disabled:cursor-not-allowed disabled:opacity-50
                      focus-visible:outline-none
                      focus-visible:ring-2 focus-visible:ring-[#203232]
                      focus-visible:ring-offset-2
                    "
                  >
                    {completed ? (
                      <CheckCircle2
                        size={21}
                        className="text-[#203232]"
                      />
                    ) : (
                      <Circle size={21} />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-medium ${
                        completed
                          ? "text-[#909999] line-through"
                          : "text-[#203232]"
                      }`}
                    >
                      {task.title}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          priorityVariants[task.priority] || "default"
                        }
                      >
                        {task.priority || "Normal"}
                      </Badge>

                      <span className="flex items-center gap-1 text-xs text-[#586666]">
                        <CalendarDays size={12} />
                        {formatDate(task.dueDate)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`
                      hidden shrink-0 text-xs font-medium sm:inline
                      ${completed ? "text-[#586666]" : "text-[#909999]"}
                    `}
                  >
                    {completed ? "Completed" : "Active"}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {isUpdating && (
        <p
          role="status"
          className="mt-3 text-xs text-[#586666]"
        >
          Updating task status...
        </p>
      )}
    </Card>
  );
}
