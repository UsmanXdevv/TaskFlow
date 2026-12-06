
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { motion } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CircleDashed,
  FolderKanban,
  ListTodo,
  Pencil,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ProjectModal from "../../features/projects/ProjectModal";
import { useGetProjectByIdQuery } from "../../features/projects/projectApi";
import { useGetTasksQuery } from "../../features/tasks/taskApi";

const STATUS_STYLES = {
  planning: "bg-slate-100 text-slate-600",
  active: "bg-emerald-50 text-emerald-700",
  "on-hold": "bg-amber-50 text-amber-700",
  completed: "bg-blue-50 text-blue-700",
};

const PRIORITY_STYLES = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-red-50 text-red-600",
};

const TASK_STATUS_STYLES = {
  todo: "bg-slate-100 text-slate-600",
  "in-progress": "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
};

function getProjectId(value) {
  if (!value) return "";
  return typeof value === "object" ? value._id : value;
}

function formatDate(value) {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not set";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getErrorMessage(error) {
  return (
    error?.data?.message ||
    error?.data?.error ||
    error?.error ||
    "Something went wrong. Please try again."
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[#909999]">{title}</p>
          <p className="mt-2 text-3xl font-bold text-[#203232]">
            {value}
          </p>
          <p className="mt-1 text-xs text-[#909999]">
            {description}
          </p>
        </div>

        <div className="rounded-xl bg-[#203232]/10 p-3 text-[#203232]">
          <Icon size={22} />
        </div>
      </div>
    </Card>
  );
}

function TaskRow({ task }) {
  return (
    <Link
      to={`/tasks/${task._id}`}
      className="flex flex-col gap-3 rounded-xl border border-[#c8cccc] p-4 transition hover:border-[#203232] hover:bg-[#f5f7f7] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#203232]/10 text-[#203232]">
          {task.status === "completed" ? (
            <CheckCircle2 size={19} />
          ) : task.status === "in-progress" ? (
            <Clock3 size={19} />
          ) : (
            <CircleDashed size={19} />
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#203232]">
            {task.title}
          </p>

          <p className="mt-1 text-xs text-[#909999]">
            Due: {formatDate(task.dueDate)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:shrink-0">
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
            TASK_STATUS_STYLES[task.status] ||
            "bg-slate-100 text-slate-600"
          }`}
        >
          {task.status?.replace("-", " ") || "todo"}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
            PRIORITY_STYLES[task.priority] ||
            PRIORITY_STYLES.medium
          }`}
        >
          {task.priority || "medium"}
        </span>

        <ArrowUpRight
          size={17}
          className="text-[#909999]"
        />
      </div>
    </Link>
  );
}

export default function ProjectDetailsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [editOpen, setEditOpen] = useState(false);

  const {
    data: projectResponse,
    isLoading: projectLoading,
    isFetching: projectFetching,
    isError: projectError,
    error: projectErrorData,
    refetch: refetchProject,
  } = useGetProjectByIdQuery(projectId, {
    skip: !projectId,
  });

  const {
    data: taskResponse,
    isLoading: tasksLoading,
    isError: tasksError,
    refetch: refetchTasks,
  } = useGetTasksQuery();

  const project = projectResponse?.data;
  const allTasks = useMemo(() => taskResponse?.data || [], [taskResponse]);

  const projectTasks = useMemo(() => {
    if (!project?._id) return [];

    return allTasks.filter(
      (task) => getProjectId(task.project) === project._id
    );
  }, [allTasks, project]);

  const statistics = useMemo(() => {
    const completed = projectTasks.filter(
      (task) => task.status === "completed"
    ).length;

    const inProgress = projectTasks.filter(
      (task) => task.status === "in-progress"
    ).length;

    const todo = projectTasks.filter(
      (task) => task.status === "todo"
    ).length;

    const total = projectTasks.length;

    return {
      total,
      completed,
      inProgress,
      todo,
      progress: total
        ? Math.round((completed / total) * 100)
        : 0,
    };
  }, [projectTasks]);

  const handleRefresh = () => {
    refetchProject();
    refetchTasks();
  };

  if (projectLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#586666]">
          <RefreshCw size={19} className="animate-spin" />
          Loading project details...
        </div>
      </div>
    );
  }

  if (projectError || !project) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle size={26} />
        </div>

        <h2 className="mt-4 text-xl font-bold text-[#203232]">
          Unable to load project
        </h2>

        <p className="mt-2 text-sm text-[#586666]">
          {getErrorMessage(projectErrorData)}
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <Button variant="secondary" onClick={() => navigate("/projects")}>
            Back to Projects
          </Button>

          <Button onClick={refetchProject}>
            <RefreshCw size={16} />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <Link
            to="/projects"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#586666] transition hover:text-[#203232]"
          >
            <ArrowLeft size={17} />
            Back to Projects
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#203232] text-white">
              <FolderKanban size={23} />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold tracking-tight text-[#203232] sm:text-3xl">
                {project.name}
              </h1>

              <p className="mt-1 text-sm text-[#909999]">
                Project overview and task progress
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={projectFetching}
          >
            <RefreshCw
              size={16}
              className={projectFetching ? "animate-spin" : ""}
            />
            Refresh
          </Button>

          <Button onClick={() => setEditOpen(true)}>
            <Pencil size={16} />
            Edit Project
          </Button>
        </div>
      </motion.div>

      {/* Project information */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <Card>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    STATUS_STYLES[project.status] ||
                    "bg-slate-100 text-slate-600"
                  }`}
                >
                  {project.status?.replace("-", " ") || "planning"}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    PRIORITY_STYLES[project.priority] ||
                    PRIORITY_STYLES.medium
                  }`}
                >
                  {project.priority || "medium"} priority
                </span>
              </div>

              <h2 className="mt-4 text-lg font-bold text-[#203232]">
                About this project
              </h2>

              <p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm leading-7 text-[#586666]">
                {project.description ||
                  "No description has been added to this project yet."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-xl bg-[#f5f7f7] p-4 sm:min-w-64">
              <div>
                <p className="text-xs text-[#909999]">Start date</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#203232]">
                  <CalendarDays size={15} />
                  {formatDate(project.startDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#909999]">Due date</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#203232]">
                  <CalendarDays size={15} />
                  {formatDate(project.dueDate)}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={statistics.total}
          icon={ListTodo}
          description="Tasks in this project"
        />

        <StatCard
          title="Completed"
          value={statistics.completed}
          icon={CheckCircle2}
          description="Successfully completed"
        />

        <StatCard
          title="In Progress"
          value={statistics.inProgress}
          icon={Clock3}
          description="Currently being worked on"
        />

        <StatCard
          title="To Do"
          value={statistics.todo}
          icon={CircleDashed}
          description="Waiting to be started"
        />
      </section>

      {/* Progress */}
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#203232]">
              Project Progress
            </h2>
            <p className="mt-1 text-xs text-[#909999]">
              Based on completed tasks
            </p>
          </div>

          <p className="text-2xl font-bold text-[#203232]">
            {statistics.progress}%
          </p>
        </div>

        <div
          className="mt-5 h-3 overflow-hidden rounded-full bg-[#c8cccc]/50"
          role="progressbar"
          aria-valuenow={statistics.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Project completion progress"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${statistics.progress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-[#203232]"
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-[#909999]">
          <span>{statistics.completed} completed</span>
          <span>{statistics.total} total tasks</span>
        </div>
      </Card>

      {/* Tasks */}
      <Card>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#203232]">
              Project Tasks
            </h2>
            <p className="mt-1 text-xs text-[#909999]">
              All tasks associated with this project
            </p>
          </div>

          <span className="rounded-full bg-[#203232]/10 px-3 py-1 text-xs font-semibold text-[#203232]">
            {statistics.total} tasks
          </span>
        </div>

        {tasksLoading ? (
          <div className="flex items-center justify-center py-12 text-sm text-[#586666]">
            <RefreshCw size={18} className="mr-2 animate-spin" />
            Loading project tasks...
          </div>
        ) : tasksError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            Unable to load tasks. Please refresh and try again.
          </div>
        ) : projectTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#c8cccc] bg-[#f5f7f7] px-5 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#586666]">
              <ListTodo size={22} />
            </div>

            <h3 className="mt-4 font-semibold text-[#203232]">
              No tasks in this project
            </h3>

            <p className="mt-2 text-sm text-[#909999]">
              Create a task and assign it to this project to see it here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {projectTasks.map((task, index) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <TaskRow task={task} />
              </motion.div>
            ))}
          </div>
        )}
      </Card>

      <ProjectModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        project={project}
      />
    </div>
  );
}
