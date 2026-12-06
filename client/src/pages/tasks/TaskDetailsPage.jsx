import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Flag,
  RefreshCw,
  AlertCircle,
  CircleDashed,
  Pencil,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router";

import {
  motion,
} from "motion/react";

import { baseApi } from "../../app/api/baseApi";
import { useUpdateTaskMutation } from "../../features/tasks/taskApi";

// Fetch one task using the existing GET /tasks/:id backend endpoint.
const taskDetailsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTaskById: builder.query({
      query: (id) => `/tasks/${id}`,
      providesTags: (result, error, id) => [
        { type: "Task", id },
      ],
    }),
  }),
});

const { useGetTaskByIdQuery } = taskDetailsApi;

const statusConfig = {
  todo: {
    label: "To Do",
    icon: CircleDashed,
    className: "border-[#c8cccc] bg-[#f5f7f7] text-[#909999]",
  },
  "in-progress": {
    label: "In Progress",
    icon: Clock3,
    className: "border-[#909999]/40 bg-[#909999]/15 text-[#586666]",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: "border-[#203232]/30 bg-[#203232]/10 text-[#203232]",
  },
};

const priorityConfig = {
  low: "border-[#c8cccc] bg-[#f5f7f7] text-[#909999]",
  medium: "border-[#909999]/40 bg-[#909999]/15 text-[#586666]",
  high: "border-red-200 bg-red-50 text-red-600",
};

function formatDateTime(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() > 9999
  ) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatDate(value) {
  if (!value) return "No due date";

  const date = new Date(value);

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() > 9999
  ) {
    return "Invalid due date";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-[#c8cccc] bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#909999]">
        <Icon size={15} className="text-[#586666]" />
        {label}
      </div>

      <p className="mt-3 break-words text-sm font-semibold text-[#203232]">
        {value}
      </p>
    </div>
  );
}

export default function TaskDetailsPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();

  // Fetch only the task selected in the URL.
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTaskByIdQuery(taskId, {
    skip: !taskId,
  });

  const [updateTask, { isLoading: isUpdating }] =
    useUpdateTaskMutation();

  // The API returns the task inside its "data" property.
  const task = data?.data || null;

  const status = task
    ? statusConfig[task.status] || statusConfig.todo
    : statusConfig.todo;

  const StatusIcon = status.icon;

  const handleStatusChange = async (event) => {
    if (!task) return;

    try {
      await updateTask({
        id: task._id,
        status: event.target.value,
      }).unwrap();
    } catch (error) {
      console.error("Task status update failed:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-[#586666]">
        <RefreshCw size={20} className="animate-spin text-[#203232]" />
        Loading task details...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle
          size={34}
          className="mx-auto text-red-500"
        />

        <h1 className="mt-4 text-xl font-semibold text-[#203232]">
          Unable to load task
        </h1>

        <p className="mt-2 text-sm text-[#586666]">
          Check your connection and try again.
        </p>

        <button
          type="button"
          onClick={refetch}
          className="mt-5 rounded-xl bg-[#203232] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#586666]"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#c8cccc] bg-white p-10 text-center shadow-sm">
        <FileText
          size={38}
          className="mx-auto text-[#909999]"
        />

        <h1 className="mt-4 text-xl font-semibold text-[#203232]">
          Task not found
        </h1>

        <p className="mt-2 text-sm text-[#586666]">
          This task may have been deleted or the link may be incorrect.
        </p>

        <Link
          to="/tasks"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#203232] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#586666]"
        >
          <ArrowLeft size={16} />
          Back to My Tasks
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/tasks")}
          className="inline-flex items-center gap-2 rounded-xl border border-[#c8cccc] bg-white px-4 py-2.5 text-sm font-medium text-[#586666] shadow-sm transition hover:border-[#203232] hover:text-[#203232]"
        >
          <ArrowLeft size={16} />
          Back to My Tasks
        </button>

        {isFetching && (
          <span className="text-xs text-[#909999]">
            Refreshing task...
          </span>
        )}
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#c8cccc] bg-white shadow-sm">
        <div className="border-b border-[#c8cccc] bg-gradient-to-r from-[#203232]/[0.06] via-transparent to-transparent p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <span className="inline-block h-1 w-8 rounded-full bg-[#203232]" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#909999]">
              Workspace / Tasks / Details
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${status.className}`}
                >
                  <StatusIcon size={14} />
                  {status.label}
                </span>

                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${
                    priorityConfig[task.priority] || priorityConfig.medium
                  }`}
                >
                  <Flag size={12} className="mr-1" />
                  {task.priority || "medium"} Priority
                </span>
              </div>

              <h1 className="break-words text-2xl font-bold tracking-tight text-[#203232] sm:text-3xl">
                {task.title}
              </h1>

              <p className="mt-3 max-w-2xl whitespace-pre-wrap break-words text-sm leading-7 text-[#586666]">
                {task.description || "No description has been added to this task."}
              </p>
            </div>

            <Link
              to="/tasks"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#c8cccc] bg-white px-4 py-2.5 text-sm font-medium text-[#586666] shadow-sm transition hover:border-[#203232] hover:text-[#203232]"
            >
              <Pencil size={15} />
              Manage Tasks
            </Link>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div>
            <h2 className="text-sm font-semibold text-[#203232]">
              Task Information
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <InfoCard
                icon={CalendarDays}
                label="Due Date"
                value={formatDate(task.dueDate)}
              />

              <InfoCard
                icon={StatusIcon}
                label="Current Status"
                value={status.label}
              />

              <InfoCard
                icon={Flag}
                label="Priority"
                value={`${task.priority || "medium"} Priority`}
              />
            </div>
          </div>

          <div className="border-t border-[#c8cccc] pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#203232]">
                  Update Task Status
                </h2>

                <p className="mt-1 text-xs text-[#909999]">
                  Changes are saved to your database.
                </p>
              </div>

              <select
                value={task.status}
                onChange={handleStatusChange}
                disabled={isUpdating}
                aria-label="Update task status"
                className="rounded-xl border border-[#c8cccc] bg-white px-4 py-3 text-sm text-[#203232] outline-none transition focus:border-[#203232] focus:ring-2 focus:ring-[#203232]/15 disabled:opacity-50"
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {isUpdating && (
              <p className="mt-3 text-xs font-medium text-[#586666]">
                Saving status...
              </p>
            )}
          </div>

          <div className="border-t border-[#c8cccc] pt-6">
            <h2 className="text-sm font-semibold text-[#203232]">
              Completion History
            </h2>

            {task.status === "completed" && task.completedAt ? (
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#203232]/20 bg-[#203232]/[0.04] p-4">
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-[#203232]"
                />

                <div>
                  <p className="text-sm font-medium text-[#203232]">
                    Task completed
                  </p>

                  <p className="mt-1 text-sm text-[#586666]">
                    {formatDateTime(task.completedAt)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-[#c8cccc] bg-[#f5f7f7] p-4">
                <p className="text-sm text-[#586666]">
                  {task.status === "completed"
                    ? "This task is marked completed, but no completion timestamp is available."
                    : "This task has not been completed yet."}
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-[#c8cccc] pt-6">
            <h2 className="text-sm font-semibold text-[#203232]">
              Activity Information
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <InfoCard
                icon={CalendarDays}
                label="Created"
                value={formatDateTime(task.createdAt)}
              />

              <InfoCard
                icon={Clock3}
                label="Last Updated"
                value={formatDateTime(task.updatedAt)}
              />
            </div>

            <p className="mt-4 text-xs leading-5 text-[#909999]">
              TaskFlow currently stores creation, last-update, and latest completion timestamps. It does not yet maintain a full event-by-event activity log.
            </p>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
