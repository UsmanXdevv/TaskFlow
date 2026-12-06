import { Link } from "react-router";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FolderKanban,
  Search,
  RefreshCw,
  Plus,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CircleDashed,
  AlertCircle,
  ArrowUpRight,
  Layers3,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";

import { useGetProjectsQuery, useDeleteProjectMutation } from "../../features/projects/projectApi";
import { useGetTasksQuery } from "../../features/tasks/taskApi";
import ProjectModal from "../../features/projects/ProjectModal";

const FILTERS = [
  { label: "All projects", value: "all" },
  { label: "Planning", value: "planning" },
  { label: "Active", value: "active" },
  { label: "On hold", value: "on-hold" },
  { label: "Completed", value: "completed" },
];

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

function getProjectId(value) {
  if (!value) return "";
  return typeof value === "object" ? value._id : value;
}

function formatDate(value) {
  if (!value) return "No due date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "No due date";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getProgress(tasks) {
  if (!tasks.length) return 0;

  const completed = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  return Math.round((completed / tasks.length) * 100);
}

function getErrorMessage(error) {
  return (
    error?.data?.message ||
    error?.data?.error ||
    error?.error ||
    "Something went wrong. Please try again."
  );
}

function ProjectCard({ project, tasks, index, onEdit, onDelete }) {
  const projectTasks = tasks.filter(
    (task) => getProjectId(task.project) === project._id
  );

  const completedTasks = projectTasks.filter(
    (task) => task.status === "completed"
  ).length;

  const progress = getProgress(projectTasks);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className="group rounded-2xl border border-[#c8cccc] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6"
    >
      {/* Project heading */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#203232] text-white">
            <FolderKanban size={22} />
          </div>

          <div className="min-w-0">
           <Link
  to={`/projects/${project._id}`}
  className="block truncate text-base font-bold text-[#203232] transition hover:text-[#586666]"
  aria-label={`View ${project.name} project details`}
>
  {project.name}
</Link>

            <p className="mt-1 text-xs text-[#909999]">
              Created project
            </p>
          </div>
        </div>

        <ArrowUpRight
          size={19}
          className="shrink-0 text-[#909999] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#203232]"
        />
      </div>

      {/* Description */}
      <p className="mt-5 min-h-10 text-sm leading-6 text-[#586666]">
        {project.description || "No project description added yet."}
      </p>

      {/* Status and priority */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            STATUS_STYLES[project.status] ||
            "bg-slate-100 text-slate-600"
          }`}
        >
          {project.status || "planning"}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            PRIORITY_STYLES[project.priority] ||
            "bg-slate-100 text-slate-600"
          }`}
        >
          {project.priority || "medium"} priority
        </span>
      </div>

      {/* Progress */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-[#586666]">
            Task progress
          </span>

          <span className="font-bold text-[#203232]">
            {progress}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#edf0f0]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="h-full rounded-full bg-[#586666]"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0f0] pt-4">
        <div className="flex items-center gap-2 text-xs text-[#586666]">
          <CheckCircle2 size={15} />
          <span>
            {completedTasks}/{projectTasks.length} tasks completed
          </span>
        </div>

        <div className="flex items-center gap-1 text-xs text-[#909999]">
          <CalendarDays size={14} />
          {formatDate(project.dueDate)}
        </div>
      </div>

      {/* Edit and delete actions */}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onEdit(project)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#c8cccc] bg-white px-3 py-2.5 text-sm font-semibold text-[#203232] transition hover:border-[#203232] hover:bg-[#f5f7f7] active:scale-[0.99]"
        >
          <Pencil size={15} />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(project)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 active:scale-[0.99]"
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>
    </motion.article>
  );
}

function LoadingCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-[#c8cccc] bg-white p-6">
      <div className="h-12 w-12 rounded-xl bg-slate-200" />
      <div className="mt-5 h-4 w-2/3 rounded bg-slate-200" />
      <div className="mt-3 h-3 w-full rounded bg-slate-100" />
      <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
      <div className="mt-7 h-2 rounded bg-slate-100" />
    </div>
  );
}

function DeleteProjectDialog({
  project,
  onClose,
  onConfirm,
  isDeleting,
  error,
}) {
  if (!project) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="delete-project-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isDeleting) {
            onClose();
          }
        }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#142020]/60 p-4 backdrop-blur-sm"
      >
        <motion.div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-project-title"
          aria-describedby="delete-project-description"
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-md rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={24} />
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              aria-label="Close dialog"
              className="rounded-lg p-2 text-[#909999] transition hover:bg-[#f5f7f7] hover:text-[#203232] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={19} />
            </button>
          </div>

          <h2
            id="delete-project-title"
            className="mt-5 text-xl font-bold text-[#203232]"
          >
            Delete project?
          </h2>

          <p
            id="delete-project-description"
            className="mt-2 text-sm leading-6 text-[#586666]"
          >
            Are you sure you want to delete{" "}
            <span className="font-bold text-[#203232]">
              {project.name}
            </span>
            ? This action cannot be undone.
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="rounded-xl border border-[#c8cccc] bg-white px-5 py-3 text-sm font-semibold text-[#586666] transition hover:bg-[#f5f7f7] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDeleting ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} />
                  Delete project
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const {
    data: projectsResponse,
    isLoading: projectsLoading,
    isFetching: projectsFetching,
    isError: projectsError,
    refetch: refetchProjects,
  } = useGetProjectsQuery();

  const {
    data: tasksResponse,
    isLoading: tasksLoading,
    isFetching: tasksFetching,
    isError: tasksError,
    refetch: refetchTasks,
  } = useGetTasksQuery();

  const [deleteProject, { isLoading: isDeleting }] =
    useDeleteProjectMutation();

  const projects = useMemo(() => Array.isArray(projectsResponse?.data) ? projectsResponse.data : [], [projectsResponse]);

  const tasks = useMemo(() => Array.isArray(tasksResponse?.data) ? tasksResponse.data : [], [tasksResponse]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        project.name?.toLowerCase().includes(searchTerm) ||
        project.description?.toLowerCase().includes(searchTerm);

      const matchesStatus =
        activeFilter === "all" ||
        project.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, activeFilter]);

  const stats = useMemo(
    () => ({
      total: projects.length,
      active: projects.filter((p) => p.status === "active").length,
      planning: projects.filter((p) => p.status === "planning").length,
      completed: projects.filter((p) => p.status === "completed").length,
    }),
    [projects]
  );

  const isLoading = projectsLoading || tasksLoading;
  const isError = projectsError || tasksError;
  const isFetching = projectsFetching || tasksFetching;

  const handleRefresh = () => {
    refetchProjects();
    refetchTasks();
  };

  const handleEditProject = (project) => {
    setSelectedProject(project);
  };

  const handleCloseModal = () => {
    setCreateModalOpen(false);
    setSelectedProject(null);
  };

  const handleOpenDeleteDialog = (project) => {
    setDeleteError("");
    setProjectToDelete(project);
  };

  const handleCloseDeleteDialog = () => {
    if (isDeleting) return;

    setDeleteError("");
    setProjectToDelete(null);
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete?._id || isDeleting) return;

    setDeleteError("");

    try {
      await deleteProject(projectToDelete._id).unwrap();
      setProjectToDelete(null);
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Page heading */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#909999]">
            <Layers3 size={16} />
            Workspace / Projects
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#203232] sm:text-3xl">
            Projects
          </h1>

          <p className="mt-2 text-sm text-[#586666]">
            Organize your work and track progress across projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#203232] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#586666] hover:shadow-md active:scale-[0.98]"
        >
          <Plus size={18} />
          Create project
        </button>
      </motion.div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total projects",
            value: stats.total,
            icon: FolderKanban,
          },
          {
            label: "Active",
            value: stats.active,
            icon: Clock3,
          },
          {
            label: "Planning",
            value: stats.planning,
            icon: CircleDashed,
          },
          {
            label: "Completed",
            value: stats.completed,
            icon: CheckCircle2,
          },
        ].map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="rounded-2xl border border-[#c8cccc] bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#909999] sm:text-sm">
                  {item.label}
                </p>

                <Icon size={19} className="text-[#586666]" />
              </div>

              <p className="mt-3 text-2xl font-bold text-[#203232]">
                {projectsLoading || projectsError ? "--" : item.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#909999]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-xl border border-[#c8cccc] bg-white py-3 pl-11 pr-4 text-sm text-[#203232] outline-none transition placeholder:text-[#909999] focus:border-[#586666] focus:ring-2 focus:ring-[#586666]/10"
            />
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#c8cccc] bg-white px-4 py-3 text-sm font-medium text-[#586666] transition hover:bg-[#f5f7f7] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeFilter === filter.value
                  ? "bg-[#203232] text-white"
                  : "border border-[#c8cccc] bg-white text-[#586666] hover:bg-[#f5f7f7]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <LoadingCard key={item} />
          ))}
        </div>
      )}

      {/* Error */}
      {!isLoading && isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto text-red-500" size={30} />

          <h3 className="mt-3 font-semibold text-red-700">
            {projectsError ? "Unable to load projects" : "Unable to load task statistics"}
          </h3>

          <p className="mt-1 text-sm text-red-600">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try again
          </button>
        </div>
      )}

      {/* Projects grid */}
      {!isLoading && !isError && (
        <>
          {filteredProjects.length > 0 ? (
            <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project, index) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    tasks={tasks}
                    index={index}
                    onEdit={handleEditProject}
                    onDelete={handleOpenDeleteDialog}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#c8cccc] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f5f7f7] text-[#586666]">
                <FolderKanban size={25} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-[#203232]">
                {projects.length === 0
                  ? "No projects yet"
                  : "No matching projects"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#909999]">
                {projects.length === 0
                  ? "Your projects will appear here when you create your first project."
                  : "Try another search term or select a different status filter."}
              </p>

              {(search || activeFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("all");
                  }}
                  className="mt-5 text-sm font-semibold text-[#203232] underline underline-offset-4"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Create / Edit modal */}
      <ProjectModal
        open={createModalOpen || Boolean(selectedProject)}
        onClose={handleCloseModal}
        project={selectedProject}
      />

      {/* Delete confirmation dialog */}
      <DeleteProjectDialog
        project={projectToDelete}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleDeleteProject}
        isDeleting={isDeleting}
        error={deleteError}
      />
    </div>
  );
}
