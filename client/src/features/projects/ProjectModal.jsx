
import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useForm } from "react-hook-form";
import {
  X,
  FolderPlus,
  LoaderCircle,
  CalendarDays,
  FileText,
  Flag,
  CircleAlert,
} from "lucide-react";

import {
  useCreateProjectMutation,
  useUpdateProjectMutation,
} from "./projectApi";

const defaultValues = {
  name: "",
  description: "",
  status: "planning",
  priority: "medium",
  startDate: "",
  dueDate: "",
};

const inputClasses =
  "mt-2 w-full rounded-xl border border-[#c8cccc] bg-white px-4 py-3 text-sm text-[#203232] outline-none transition placeholder:text-[#a0aaaa] focus:border-[#586666] focus:ring-2 focus:ring-[#586666]/10";

const labelClasses = "text-sm font-semibold text-[#586666]";

function formatInputDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
}

export default function ProjectModal({
  open,
  onClose,
  project = null,
}) {
  const isEditing = Boolean(project);

  const [createProject, createState] = useCreateProjectMutation();
  const [updateProject, updateState] = useUpdateProjectMutation();

  const isLoading = createState.isLoading || updateState.isLoading;
  const error = isEditing ? updateState.error : createState.error;

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues,
  });

  const startDate = getValues("startDate");

  useEffect(() => {
    if (!open) return;

    if (project) {
      reset({
        name: project.name || "",
        description: project.description || "",
        status: project.status || "planning",
        priority: project.priority || "medium",
        startDate: formatInputDate(project.startDate),
        dueDate: formatInputDate(project.dueDate),
      });
    } else {
      reset(defaultValues);
    }
  }, [open, project, reset]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, isLoading, onClose]);

  const onSubmit = async (values) => {
    const projectData = {
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      startDate: values.startDate || null,
      dueDate: values.dueDate || null,
    };

    try {
      if (isEditing) {
        await updateProject({
          id: project._id,
          ...projectData,
        }).unwrap();
      } else {
        await createProject(projectData).unwrap();
      }

      reset(defaultValues);
      onClose();
    } catch (err) {
      console.error(
        isEditing ? "Project update failed:" : "Project creation failed:",
        err
      );
    }
  };

  const errorMessage =
    error?.data?.message ||
    error?.data?.error ||
    (error ? "Something went wrong. Please try again." : "");

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#142020]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isLoading
            ) {
              onClose();
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#c8cccc] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#edf0f0] px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#203232] text-white">
                  <FolderPlus size={21} />
                </div>

                <div>
                  <h2
                    id="project-modal-title"
                    className="text-lg font-bold text-[#203232]"
                  >
                    {isEditing ? "Edit project" : "Create new project"}
                  </h2>

                  <p className="mt-1 text-xs text-[#909999]">
                    {isEditing
                      ? "Update your project information."
                      : "Add details to organize your work."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                aria-label="Close modal"
                className="rounded-lg p-2 text-[#909999] transition hover:bg-[#f5f7f7] hover:text-[#203232] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="max-h-[75vh] space-y-5 overflow-y-auto px-5 py-6 sm:px-7"
            >
              {/* Name */}
              <div>
                <label className={labelClasses}>
                  Project name <span className="text-red-500">*</span>
                </label>

                <input
                  {...register("name", {
                    required: "Project name is required.",
                    minLength: {
                      value: 3,
                      message: "Enter at least 3 characters.",
                    },
                    maxLength: {
                      value: 80,
                      message: "Maximum 80 characters allowed.",
                    },
                  })}
                  placeholder="e.g. Website Redesign"
                  className={inputClasses}
                  autoFocus
                />

                {errors.name && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className={labelClasses}>
                  <span className="inline-flex items-center gap-2">
                    <FileText size={15} />
                    Description
                  </span>
                </label>

                <textarea
                  {...register("description", {
                    maxLength: {
                      value: 1000,
                      message: "Maximum 1000 characters allowed.",
                    },
                  })}
                  rows={4}
                  placeholder="Describe the purpose and goals of this project..."
                  className={`${inputClasses} resize-none`}
                />

                {errors.description && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>

              {/* Status and priority */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClasses}>
                    Project status
                  </label>

                  <select
                    {...register("status")}
                    className={inputClasses}
                  >
                    <option value="planning">Planning</option>
                    <option value="active">Active</option>
                    <option value="on-hold">On hold</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className={labelClasses}>
                    <span className="inline-flex items-center gap-2">
                      <Flag size={15} />
                      Priority
                    </span>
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
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClasses}>
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={15} />
                      Start date
                    </span>
                  </label>

                  <input
                    type="date"
                    {...register("startDate", {
                      validate: (value) => {
                        const dueDate = getValues("dueDate");

                        if (value && dueDate && dueDate < value) {
                          return "Start date must be before due date.";
                        }

                        return true;
                      },
                    })}
                    className={inputClasses}
                  />

                  {errors.startDate && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.startDate.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClasses}>
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={15} />
                      Due date
                    </span>
                  </label>

                  <input
                    type="date"
                    {...register("dueDate", {
                      validate: (value) => {
                        if (
                          value &&
                          startDate &&
                          value < startDate
                        ) {
                          return "Due date cannot be before start date.";
                        }

                        return true;
                      },
                    })}
                    className={inputClasses}
                  />

                  {errors.dueDate && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.dueDate.message}
                    </p>
                  )}
                </div>
              </div>

              {/* API error */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  <CircleAlert size={18} className="mt-0.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#edf0f0] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isLoading}
                  className="rounded-xl border border-[#c8cccc] bg-white px-5 py-3 text-sm font-semibold text-[#586666] transition hover:bg-[#f5f7f7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#203232] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#586666] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      {isEditing ? "Saving..." : "Creating..."}
                    </>
                  ) : (
                    <>
                      <FolderPlus size={17} />
                      {isEditing ? "Save changes" : "Create project"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
