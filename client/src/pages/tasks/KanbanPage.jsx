import { useMemo, useState } from "react";

import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

import { useDroppable } from "@dnd-kit/core";

import { CSS } from "@dnd-kit/utilities";

import {
  CircleDashed,
  Clock3,
  CheckCircle2,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  LayoutGrid,
  GripVertical,
} from "lucide-react";

import { motion } from "motion/react";

import {
  useGetTasksQuery,
  useUpdateTaskMutation,
} from "../../features/tasks/taskApi";

// Kanban column configuration
const columns = [
  {
    id: "todo",
    title: "To Do",
    description: "Tasks waiting to be started",
    icon: CircleDashed,
    color: "text-[#909999]",
    indicator: "bg-[#909999]",
  },
  {
    id: "in-progress",
    title: "In Progress",
    description: "Currently being worked on",
    icon: Clock3,
    color: "text-[#586666]",
    indicator: "bg-[#586666]",
  },
  {
    id: "completed",
    title: "Completed",
    description: "Successfully finished tasks",
    icon: CheckCircle2,
    color: "text-[#203232]",
    indicator: "bg-[#203232]",
  },
];

const priorityStyles = {
  low: "border-[#c8cccc] bg-[#f5f7f7] text-[#909999]",
  medium: "border-[#909999]/40 bg-[#909999]/15 text-[#586666]",
  high: "border-red-200 bg-red-50 text-red-600",
};

const formatDate = (dateValue) => {
  if (!dateValue) return "No due date";

  const date = new Date(dateValue);

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() > 9999
  ) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

// Individual draggable task card
function KanbanTaskCard({ task, disabled }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task._id,
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <motion.article
      ref={setNodeRef}
      style={style}
      layout
      className={`rounded-xl border border-[#c8cccc] bg-white p-4 shadow-sm transition hover:border-[#203232]/40 hover:shadow-md ${
        isDragging ? "z-50 shadow-lg shadow-[#203232]/20" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
              priorityStyles[task.priority] ||
              priorityStyles.medium
            }`}
          >
            {task.priority || "medium"}
          </span>

          <h3 className="mt-3 break-words text-sm font-semibold leading-6 text-[#203232]">
            {task.title}
          </h3>
        </div>

        <button
          type="button"
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label={`Drag ${task.title}`}
          className="shrink-0 cursor-grab rounded-lg p-2 text-[#909999] transition hover:bg-[#f5f7f7] hover:text-[#203232] active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
        >
          <GripVertical size={18} />
        </button>
      </div>

      {task.description && (
        <p className="mt-2 line-clamp-3 break-words text-xs leading-5 text-[#586666]">
          {task.description}
        </p>
      )}

      <div className="mt-4 flex items-center gap-2 border-t border-[#c8cccc] pt-3 text-xs text-[#586666]">
        <CalendarDays size={14} className="text-[#909999]" />
        <span>{formatDate(task.dueDate)}</span>
      </div>
    </motion.article>
  );
}

// Droppable Kanban column
function KanbanColumn({
  column,
  tasks,
  isUpdating,
}) {
  const {
    setNodeRef,
    isOver,
  } = useDroppable({
    id: column.id,
  });

  const Icon = column.icon;

  return (
    <section className="flex min-w-0 flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={`rounded-xl bg-[#f5f7f7] p-2 ${column.color}`}>
            <Icon size={19} />
          </div>

          <div className="min-w-0">
            <h2 className="font-semibold text-[#203232]">
              {column.title}
            </h2>

            <p className="text-xs text-[#909999]">
              {column.description}
            </p>
          </div>
        </div>

        <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#f5f7f7] px-2 text-xs font-semibold text-[#586666]">
          {tasks.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={`min-h-[350px] flex-1 space-y-3 rounded-2xl border p-3 transition-colors ${
          isOver
            ? "border-[#203232] bg-[#203232]/[0.04]"
            : "border-[#c8cccc] bg-[#f5f7f7]/60"
        }`}
      >
        <SortableContext
          items={tasks.map((task) => task._id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <KanbanTaskCard
              key={task._id}
              task={task}
              disabled={isUpdating}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c8cccc] px-4 text-center">
            <Icon
              size={27}
              className="text-[#c8cccc]"
            />

            <p className="mt-3 text-sm font-medium text-[#586666]">
              No tasks here
            </p>

            <p className="mt-1 text-xs text-[#909999]">
              Drag a task into this column
            </p>
          </div>
        )}

        {tasks.length > 0 && (
          <p className="py-2 text-center text-[11px] text-[#909999]">
            Drop tasks here to change status
          </p>
        )}
      </div>
    </section>
  );
}

// Main Kanban page
export default function KanbanPage() {
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTasksQuery();

  const [
    updateTask,
    { isLoading: isUpdating },
  ] = useUpdateTaskMutation();

  const tasks = useMemo(() => data?.data || [], [data]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),

    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Group tasks by their current status
  const groupedTasks = useMemo(() => {
    return {
      todo: tasks.filter(
        (task) => task.status === "todo"
      ),

      "in-progress": tasks.filter(
        (task) => task.status === "in-progress"
      ),

      completed: tasks.filter(
        (task) => task.status === "completed"
      ),
    };
  }, [tasks]);

  // Handle drag-and-drop status changes
  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const draggedTask = tasks.find(
      (task) => task._id === active.id
    );

    if (!draggedTask) return;

    // The drop target can be a column or another task
    let targetStatus = columns.find(
      (column) => column.id === over.id
    )?.id;

    if (!targetStatus) {
      const targetTask = tasks.find(
        (task) => task._id === over.id
      );

      targetStatus = targetTask?.status;
    }

    if (
      !targetStatus ||
      draggedTask.status === targetStatus
    ) {
      return;
    }

    try {
      setActionError("");
      setSuccessMessage("");

      await updateTask({
        id: draggedTask._id,
        status: targetStatus,
      }).unwrap();

      const statusLabel = columns.find(
        (column) => column.id === targetStatus
      )?.title;

      setSuccessMessage(
        `Task moved to ${statusLabel}.`
      );
    } catch (error) {
      console.error("Kanban status update failed:", error);

      setActionError(
        error?.data?.message ||
        "Unable to update task status. Please try again."
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#c8cccc] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-1 w-8 rounded-full bg-[#203232]" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#909999]">
              Workspace / Kanban
            </p>
          </div>

          <h1 className="mt-2 flex items-center gap-3 text-2xl font-bold tracking-tight text-[#203232] sm:text-3xl">
            <LayoutGrid
              size={28}
              className="text-[#203232]"
            />
            Kanban Board
          </h1>

          <p className="mt-2 text-sm text-[#586666]">
            Organize your workflow visually. Drag tasks between columns to update their status.
          </p>
        </div>

        <button
          type="button"
          onClick={refetch}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#c8cccc] bg-white px-4 py-3 text-sm font-medium text-[#203232] shadow-sm transition hover:border-[#203232] hover:bg-[#f5f7f7] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh Board
        </button>
      </div>

      {/* Board summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#c8cccc] bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-[#909999]">Total Tasks</p>
          <p className="mt-2 text-2xl font-bold text-[#203232]">
            {tasks.length}
          </p>
        </div>

        {columns.map((column) => {
          const Icon = column.icon;

          return (
            <div
              key={column.id}
              className="rounded-2xl border border-[#c8cccc] bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <Icon
                  size={15}
                  className={column.color}
                />

                <p className="text-xs font-medium uppercase tracking-wider text-[#909999]">
                  {column.title}
                </p>
              </div>

              <p className="mt-2 text-2xl font-bold text-[#203232]">
                {groupedTasks[column.id].length}
              </p>
            </div>
          );
        })}
      </div>

      {/* Success message */}
      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#203232]/20 bg-[#203232]/[0.04] p-4 text-sm font-medium text-[#203232]"
        >
          {successMessage}
        </div>
      )}

      {/* Error message */}
      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={17} />
            {actionError}
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-64 items-center justify-center gap-3 text-[#586666]">
          <RefreshCw
            size={20}
            className="animate-spin text-[#203232]"
          />
          Loading your Kanban board...
        </div>
      )}

      {/* API error */}
      {isError && !isLoading && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle
            size={32}
            className="mx-auto text-red-500"
          />

          <p className="mt-3 font-medium text-[#203232]">
            Unable to load your board
          </p>

          <button
            type="button"
            onClick={refetch}
            className="mt-4 rounded-lg bg-[#203232] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#586666]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Kanban board */}
      {!isLoading && !isError && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {columns.map((column, index) => (
              <motion.div
                key={column.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.08,
                }}
              >
                <KanbanColumn
                  column={column}
                  tasks={groupedTasks[column.id]}
                  isUpdating={isUpdating}
                />
              </motion.div>
            ))}
          </div>
        </DndContext>
      )}

      {/* Updating indicator */}
      {isUpdating && (
        <div className="flex items-center gap-2 text-xs font-medium text-[#586666]">
          <RefreshCw
            size={14}
            className="animate-spin text-[#203232]"
          />
          Saving task status...
        </div>
      )}
    </div>
  );
}
