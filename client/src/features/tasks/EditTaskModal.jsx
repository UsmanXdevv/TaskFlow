import { useEffect, useState } from "react";

import {
  CalendarDays,
  LoaderCircle,
  Save,
} from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { taskSchema } from "../../schemas/taskSchema";
import { useUpdateTaskMutation } from "./taskApi";
import { useGetProjectsQuery } from "../projects/projectApi";

import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";

const inputClasses =
  "mt-2 w-full rounded-xl border border-[#c8cccc] bg-white px-4 py-3 text-sm text-[#203232] outline-none transition placeholder:text-[#909999]/70 focus:border-[#203232] focus:ring-2 focus:ring-[#203232]/15";

const labelClasses = "text-sm font-medium text-[#586666]";

const defaultValues = {
  title: "",
  description: "",
  priority: "medium",
  status: "todo",
  dueDate: "",
  project: "",
};

function getDateValue(value) {
  if (!value) return "";

  const date = new Date(value);

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() > 9999
  ) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

export default function EditTaskModal({
  open,
  onClose,
  task,
}) {
  const [serverMessage, setServerMessage] = useState("");

  const [updateTask, { isLoading }] =
    useUpdateTaskMutation();

  const {
    data: projectsData,
    isLoading: projectsLoading,
    isError: projectsError,
  } = useGetProjectsQuery();

  const projects = projectsData?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues,
  });

  useEffect(() => {
    if (open && task) {
      const projectId =
        typeof task.project === "object"
          ? task.project?._id || ""
          : task.project || "";

      reset({
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "medium",
        status: task.status || "todo",
        dueDate: getDateValue(task.dueDate),
        project: projectId,
      });

      
    }

    if (!open) {
      reset(defaultValues);
    }
  }, [open, task, reset]);

  const onSubmit = async (values) => {
    if (!task?._id) return;

    try {
      setServerMessage("");

      const payload = {
        id: task._id,
        ...values,
        dueDate: values.dueDate || null,
        project: values.project || null,
      };

      await updateTask(payload).unwrap();

      reset(defaultValues);
      onClose();
    } catch (error) {
      console.error("Task update failed:", error);

      setServerMessage(
        error?.data?.message ||
          "Unable to update task. Please try again."
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Task"
      description="Update your task details and save your changes."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        <div>
          <label className={labelClasses}>
            Task Title *
          </label>

          <input
            {...register("title")}
            placeholder="Enter task title"
            className={inputClasses}
          />

          {errors.title && (
            <p className="mt-2 text-xs text-red-600">
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClasses}>
            Description
          </label>

          <textarea
            {...register("description")}
            rows={3}
            placeholder="Describe your task..."
            className={`${inputClasses} resize-none`}
          />

          {errors.description && (
            <p className="mt-2 text-xs text-red-600">
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Project assignment */}
        <div>
          <label className={labelClasses}>
            Assign to Project
          </label>

          <select
            {...register("project")}
            disabled={projectsLoading}
            className={inputClasses}
          >
            <option value="">
              {projectsLoading
                ? "Loading projects..."
                : "No project — keep unassigned"}
            </option>

            {projects.map((project) => (
              <option
                key={project._id}
                value={project._id}
              >
                {project.name}
              </option>
            ))}
          </select>

          {projectsError && (
            <p className="mt-2 text-xs text-amber-700">
              Projects could not be loaded. You can still save this task without a project.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClasses}>
              Priority
            </label>

            <select
              {...register("priority")}
              className={inputClasses}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className={labelClasses}>
              Status
            </label>

            <select
              {...register("status")}
              className={inputClasses}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelClasses}>
            Due Date
          </label>

          <div className="relative">
            <input
              type="date"
              {...register("dueDate")}
              className={inputClasses}
            />

            <CalendarDays
              size={18}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#909999]"
            />
          </div>
        </div>

        {serverMessage && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {serverMessage}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-[#c8cccc] pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isLoading}
            className="min-w-36"
          >
            {isLoading ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}