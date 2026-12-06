
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";

import {
  Plus,
  Search,
  ListTodo,
  CircleDashed,
  Clock3,
  CheckCircle2,
  CalendarDays,
  FolderKanban,
  Flag,
  Trash2,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  Inbox,
  X,
} from "lucide-react";

import {
  useGetTasksQuery,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} from "../../features/tasks/taskApi";

import CreateTaskModal from "../../features/tasks/CreateTaskModal";

const statusConfig = {
  todo: {
    label: "To Do",
    icon: CircleDashed,
    className: "bg-[#f5f7f7] text-[#586666]",
  },

  "in-progress": {
    label: "In Progress",
    icon: Clock3,
    className: "bg-amber-50 text-amber-700",
  },

  completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700",
  },
};

const priorityConfig = {
  low: "bg-[#f5f7f7] text-[#586666]",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-red-50 text-red-600",
};

const filters = [
  { value: "all", label: "All Tasks" },
  { value: "todo", label: "To Do" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

const formatDate = (value) => {
  if (!value) return "No due date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

const getErrorMessage = (error, fallback) =>
  error?.data?.message || fallback;

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#c8cccc] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-[#586666]">
          {label}
        </span>

        <span className="rounded-xl bg-[#f5f7f7] p-2.5 text-[#203232]">
          <Icon size={20} />
        </span>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-[#203232]">
        {value}
      </p>
    </div>
  );
}

export default function MyTasksPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");

  const [priorityFilter, setPriorityFilter] =
    useState("all");

  const [createOpen, setCreateOpen] =
    useState(false);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [busyTaskId, setBusyTaskId] =
    useState(null);

  const [actionError, setActionError] =
    useState("");

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetTasksQuery();

  const [updateTask] = useUpdateTaskMutation();

  const [deleteTask, { isLoading: isDeleting }] =
    useDeleteTaskMutation();

  const tasks = useMemo(
    () => (Array.isArray(data?.data) ? data.data : []),
    [data]
  );

  const statistics = useMemo(
    () => ({
      total: tasks.length,

      todo: tasks.filter(
        (task) => task.status === "todo"
      ).length,

      inProgress: tasks.filter(
        (task) => task.status === "in-progress"
      ).length,

      completed: tasks.filter(
        (task) => task.status === "completed"
      ).length,
    }),
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === "all" ||
        task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        task.priority === priorityFilter;

      const searchableText = [
        task.title,
        task.description,
        task.project?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        matchesPriority &&
        searchableText.includes(query)
      );
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  const handleStatusChange = async (task, status) => {
    if (task.status === status || busyTaskId) {
      return;
    }

    setActionError("");
    setBusyTaskId(task._id);

    try {
      await updateTask({
        id: task._id,
        status,
      }).unwrap();
    } catch (error) {
      setActionError(
        getErrorMessage(error, "Unable to update task.")
      );
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || isDeleting || busyTaskId) {
      return;
    }

    setActionError("");

    try {
      await deleteTask(deleteTarget._id).unwrap();
      setDeleteTarget(null);
    } catch (error) {
      setActionError(
        getErrorMessage(error, "Unable to delete task.")
      );

      setDeleteTarget(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl space-y-6"
    >
      {/* Page heading */}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#909999]">
            Workspace / Tasks
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#203232]">
            My Tasks
          </h1>

          <p className="mt-2 text-sm text-[#586666]">
            Organize, prioritize and track your daily work.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#203232] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#586666]"
        >
          <Plus size={18} />
          New Task
        </button>
      </header>

      {/* Statistics */}

      {!isLoading && !isError && (
        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            label="Total Tasks"
            value={statistics.total}
            icon={ListTodo}
          />

          <StatCard
            label="To Do"
            value={statistics.todo}
            icon={CircleDashed}
          />

          <StatCard
            label="In Progress"
            value={statistics.inProgress}
            icon={Clock3}
          />

          <StatCard
            label="Completed"
            value={statistics.completed}
            icon={CheckCircle2}
          />
        </section>
      )}

      {/* Filters */}

      <section className="space-y-4 rounded-2xl border border-[#c8cccc] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#909999]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="w-full rounded-xl border border-[#c8cccc] bg-[#f5f7f7] py-3 pl-11 pr-4 text-sm text-[#203232] outline-none transition focus:border-[#203232] focus:bg-white"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(event.target.value)
            }
            aria-label="Filter by priority"
            className="rounded-xl border border-[#c8cccc] bg-white px-4 py-3 text-sm text-[#586666] outline-none focus:border-[#203232]"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>

          <button
            type="button"
            onClick={refetch}
            disabled={isFetching}
            aria-label="Refresh tasks"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#c8cccc] px-4 py-3 text-sm text-[#586666] transition hover:bg-[#f5f7f7] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={statusFilter === filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                statusFilter === filter.value
                  ? "bg-[#203232] text-white"
                  : "bg-[#f5f7f7] text-[#586666] hover:bg-[#eaf0ed]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </section>

      {/* Mutation errors */}

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />

          <p className="flex-1">{actionError}</p>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setActionError("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Loading state */}

      {isLoading ? (
        <div
          role="status"
          className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border border-[#c8cccc] bg-white text-sm text-[#586666]"
        >
          <RefreshCw
            size={20}
            className="animate-spin"
          />

          Loading your tasks...
        </div>
      ) : isError ? (
        /* Query error state */

        <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
          <AlertCircle
            size={36}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 font-semibold text-[#203232]">
            Unable to load tasks
          </h2>

          <p className="mt-2 text-sm text-[#586666]">
            {getErrorMessage(
              error,
              "Check your connection and try again."
            )}
          </p>

          <button
            type="button"
            onClick={refetch}
            className="mt-5 rounded-xl bg-[#203232] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      ) : (
        /* Task list */

        <section className="overflow-hidden rounded-2xl border border-[#c8cccc] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#c8cccc] p-5">
            <div>
              <h2 className="font-semibold text-[#203232]">
                Task List
              </h2>

              <p className="mt-1 text-xs text-[#909999]">
                Showing {filteredTasks.length} of {tasks.length} tasks
              </p>
            </div>

            {isFetching && (
              <span className="text-xs text-[#909999]">
                Refreshing...
              </span>
            )}
          </div>

          {filteredTasks.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Inbox
                size={42}
                className="mx-auto text-[#909999]"
              />

              <h3 className="mt-4 font-semibold text-[#203232]">
                {tasks.length === 0
                  ? "No tasks yet"
                  : "No matching tasks"}
              </h3>

              <p className="mt-2 text-sm text-[#586666]">
                {tasks.length === 0
                  ? "Create your first task to get started."
                  : "Try changing your search or filters."}
              </p>

              <button
                type="button"
                onClick={
                  tasks.length === 0
                    ? () => setCreateOpen(true)
                    : resetFilters
                }
                className="mt-5 rounded-xl bg-[#203232] px-5 py-3 text-sm font-semibold text-white"
              >
                {tasks.length === 0
                  ? "Create Task"
                  : "Clear Filters"}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#c8cccc]/60">
              {filteredTasks.map((task) => {
                const status =
                  statusConfig[task.status] ||
                  statusConfig.todo;

                const StatusIcon = status.icon;

                return (
                  <article
                    key={task._id}
                    className="flex flex-col gap-4 p-5 transition hover:bg-[#f5f7f7]/60 lg:flex-row lg:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div
                        className={`shrink-0 rounded-xl p-3 ${status.className}`}
                      >
                        <StatusIcon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/tasks/${task._id}`}
                          className="break-words text-sm font-semibold text-[#203232] hover:underline"
                        >
                          {task.title}
                        </Link>

                        {task.description && (
                          <p className="mt-1 line-clamp-2 break-words text-xs leading-5 text-[#586666]">
                            {task.description}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#909999]">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={14} />
                            {formatDate(task.dueDate)}
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <FolderKanban size={14} />
                            {task.project?.name || "Unassigned"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium capitalize ${
                          priorityConfig[task.priority] ||
                          priorityConfig.medium
                        }`}
                      >
                        <Flag size={12} />
                        {task.priority || "medium"}
                      </span>

                      <select
                        value={task.status}
                        disabled={Boolean(busyTaskId) || isDeleting}
                        onChange={(event) =>
                          handleStatusChange(
                            task,
                            event.target.value
                          )
                        }
                        aria-label={`Status of ${task.title}`}
                        className="rounded-xl border border-[#c8cccc] bg-white px-3 py-2.5 text-xs font-medium text-[#586666] outline-none focus:border-[#203232] disabled:opacity-50"
                      >
                        <option value="todo">To Do</option>

                        <option value="in-progress">
                          In Progress
                        </option>

                        <option value="completed">
                          Completed
                        </option>
                      </select>

                      <Link
                        to={`/tasks/${task._id}`}
                        title="View task details"
                        aria-label={`View ${task.title}`}
                        className="rounded-lg border border-[#c8cccc] p-2.5 text-[#586666] transition hover:border-[#203232] hover:text-[#203232]"
                      >
                        <ArrowUpRight size={16} />
                      </Link>

                      <button
                        type="button"
                        title="Delete task"
                        aria-label={`Delete ${task.title}`}
                        disabled={isDeleting || Boolean(busyTaskId)}
                        onClick={() => setDeleteTarget(task)}
                        className="rounded-lg p-2.5 text-[#909999] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Reusable create task modal */}

      <CreateTaskModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />

      {/* Delete confirmation */}

      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-task-title"
            aria-describedby="delete-task-description"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="inline-flex rounded-xl bg-red-50 p-3 text-red-600">
              <Trash2 size={24} />
            </div>

            <h2
              id="delete-task-title"
              className="mt-4 text-xl font-bold text-[#203232]"
            >
              Delete Task?
            </h2>

            <p
              id="delete-task-description"
              className="mt-3 break-words text-sm leading-6 text-[#586666]"
            >
              Are you sure you want to delete "
              {deleteTarget.title}"? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#c8cccc] px-4 py-2.5 text-sm font-semibold text-[#586666] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Task"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
