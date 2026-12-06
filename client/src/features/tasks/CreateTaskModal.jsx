import { useEffect } from "react";

import {
  CalendarDays,
  LoaderCircle,
  Plus,
} from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { taskSchema } from "../../schemas/taskSchema";
import { useCreateTaskMutation } from "./taskApi";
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

export default function CreateTaskModal({ open, onClose }) {
  const [createTask, { isLoading, error }] =
    useCreateTaskMutation();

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
    if (!open) {
      reset(defaultValues);
    }
  }, [open, reset]);

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      dueDate: values.dueDate || null,
      project: values.project || null,
    };

    try {
      await createTask(payload).unwrap();

      reset(defaultValues);
      onClose();
    } catch (submitError) {
      console.error("Task creation failed:", submitError);
    }
  };

  const serverMessage =
    error?.data?.message ||
    (error
      ? "Unable to create task. Please try again."
      : "");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create New Task"
      description="Add a task and keep your work organized."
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
            placeholder="e.g. Complete dashboard design"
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
            placeholder="Describe what needs to be done..."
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
              Projects could not be loaded. You can still create an unassigned task.
            </p>
          )}

          {!projectsLoading &&
            !projectsError &&
            projects.length === 0 && (
              <p className="mt-2 text-xs text-[#909999]">
                You have no projects yet. Create one from the Projects page.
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
                Creating...
              </>
            ) : (
              <>
                <Plus size={17} />
                Create Task
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}