
import mongoose from "mongoose";

import Task from "../models/Task.js";
import Project from "../models/Project.js";
import Notification from "../models/Notification.js";

const ALLOWED_FIELDS = [
  "title",
  "description",
  "priority",
  "status",
  "dueDate",
  "project",
];

const VALID_STATUSES = [
  "todo",
  "in-progress",
  "completed",
];

const VALID_PRIORITIES = [
  "low",
  "medium",
  "high",
];

const hasField = (object, field) =>
  Object.prototype.hasOwnProperty.call(object, field);

const isValidId = (id) =>
  typeof id === "string" &&
  mongoose.isObjectIdOrHexString(id);

const isValidBody = (body) =>
  body !== null &&
  typeof body === "object" &&
  !Array.isArray(body);

const sendError = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

// Extract only permitted fields
const cleanTaskData = (body) => {
  const data = {};

  for (const field of ALLOWED_FIELDS) {
    if (hasField(body, field)) {
      data[field] = body[field];
    }
  }

  return data;
};

// Normalize input values
const normalizeTaskData = (data) => {
  const normalized = { ...data };

  if (typeof normalized.title === "string") {
    normalized.title = normalized.title.trim();
  }

  if (typeof normalized.description === "string") {
    normalized.description =
      normalized.description.trim();
  }

  if (normalized.dueDate === "") {
    normalized.dueDate = null;
  }

  if (normalized.project === "") {
    normalized.project = null;
  }

  return normalized;
};

// Validate task input
const validateTaskData = (data, isCreate = false) => {
  if (isCreate || hasField(data, "title")) {
    if (
      typeof data.title !== "string" ||
      data.title.length < 3 ||
      data.title.length > 100
    ) {
      return "Task title must be between 3 and 100 characters";
    }
  }

  if (hasField(data, "description")) {
    if (
      typeof data.description !== "string" ||
      data.description.length > 1000
    ) {
      return "Description must be a string of up to 1000 characters";
    }
  }

  if (
    hasField(data, "priority") &&
    !VALID_PRIORITIES.includes(data.priority)
  ) {
    return "Invalid task priority";
  }

  if (
    hasField(data, "status") &&
    !VALID_STATUSES.includes(data.status)
  ) {
    return "Invalid task status";
  }

  if (
    hasField(data, "project") &&
    data.project !== null &&
    !isValidId(data.project)
  ) {
    return "Invalid project ID";
  }

  if (
    hasField(data, "dueDate") &&
    data.dueDate !== null
  ) {
    if (
      typeof data.dueDate !== "string" &&
      typeof data.dueDate !== "number"
    ) {
      return "Invalid due date";
    }

    if (
      typeof data.dueDate === "number" &&
      !Number.isFinite(data.dueDate)
    ) {
      return "Invalid due date";
    }

    // Reject invalid calendar dates such as 2026-02-30
    if (typeof data.dueDate === "string") {
      const match = data.dueDate.match(
        /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/
      );

      if (!match) {
        return "Due date must use ISO date format";
      }

      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);

      const calendarDate = new Date(
        `${match[1]}-${match[2]}-${match[3]}T00:00:00.000Z`
      );

      if (
        Number.isNaN(calendarDate.getTime()) ||
        calendarDate.getUTCFullYear() !== year ||
        calendarDate.getUTCMonth() + 1 !== month ||
        calendarDate.getUTCDate() !== day
      ) {
        return "Invalid due date";
      }
    }

    const date = new Date(data.dueDate);

    if (
      Number.isNaN(date.getTime()) ||
      date.getUTCFullYear() < 1 ||
      date.getUTCFullYear() > 9999
    ) {
      return "Invalid due date";
    }

    data.dueDate = date;
  }

  return null;
};

// Validate project ownership
const validateProjectOwnership = async (
  projectId,
  userId
) => {
  if (projectId === undefined || projectId === null) {
    return true;
  }

  if (!isValidId(projectId)) {
    return false;
  }

  const project = await Project.exists({
    _id: projectId,
    user: userId,
  });

  return Boolean(project);
};

// Restrict populated project to authenticated user
const projectPopulation = (userId) => ({
  path: "project",
  select: "name",
  match: {
    user: userId,
  },
});

// Notification failures must not fail successful task operations
const createNotificationSafely = async (data) => {
  try {
    await Notification.create(data);
  } catch (error) {
    console.error(
      "Task notification creation failed:",
      error.message
    );
  }
};

// Compare normalized field values
const valuesAreEqual = (current, incoming) => {
  if (current == null && incoming == null) {
    return true;
  }

  if (current == null || incoming == null) {
    return false;
  }

  if (
    current instanceof Date ||
    incoming instanceof Date
  ) {
    return (
      new Date(current).getTime() ===
      new Date(incoming).getTime()
    );
  }

  return String(current) === String(incoming);
};

// ==========================================
// CREATE TASK
// ==========================================

export const createTask = async (req, res, next) => {
  try {
    if (!isValidBody(req.body)) {
      return sendError(
        res,
        400,
        "Invalid request body"
      );
    }

    const data = normalizeTaskData(
      cleanTaskData(req.body)
    );

    const validationError = validateTaskData(data, true);

    if (validationError) {
      return sendError(res, 400, validationError);
    }

    const validProject = await validateProjectOwnership(
      data.project,
      req.user._id
    );

    if (!validProject) {
      return sendError(
        res,
        400,
        "Invalid project or project does not belong to you"
      );
    }

    const task = await Task.create({
      ...data,
      user: req.user._id,
      completedAt:
        data.status === "completed"
          ? new Date()
          : null,
    });

    await task.populate(
      projectPopulation(req.user._id)
    );

    await createNotificationSafely({
      user: req.user._id,
      title: "Task created",
      message: `Your task "${task.title}" was created successfully.`,
      type: "task_created",
      entityType: "task",
      entityId: task._id,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// GET ALL TASKS
// ==========================================

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({
      user: req.user._id,
    })
      .populate(projectPopulation(req.user._id))
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .lean();

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// GET SINGLE TASK
// ==========================================

export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "Invalid task ID"
      );
    }

    const task = await Task.findOne({
      _id: id,
      user: req.user._id,
    })
      .populate(projectPopulation(req.user._id))
      .lean();

    if (!task) {
      return sendError(
        res,
        404,
        "Task not found"
      );
    }

    return res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// UPDATE TASK
// ==========================================

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "Invalid task ID"
      );
    }

    if (!isValidBody(req.body)) {
      return sendError(
        res,
        400,
        "Invalid request body"
      );
    }

    const data = normalizeTaskData(
      cleanTaskData(req.body)
    );

    if (Object.keys(data).length === 0) {
      return sendError(
        res,
        400,
        "No valid task fields provided"
      );
    }

    const validationError = validateTaskData(data);

    if (validationError) {
      return sendError(res, 400, validationError);
    }

    const existingTask = await Task.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!existingTask) {
      return sendError(
        res,
        404,
        "Task not found"
      );
    }

    if (hasField(data, "project")) {
      const validProject =
        await validateProjectOwnership(
          data.project,
          req.user._id
        );

      if (!validProject) {
        return sendError(
          res,
          400,
          "Invalid project or project does not belong to you"
        );
      }
    }

    // Ignore fields whose values have not changed
    const changes = {};

    for (const [field, value] of Object.entries(data)) {
      if (!valuesAreEqual(existingTask[field], value)) {
        changes[field] = value;
      }
    }

    // Avoid unnecessary writes and notifications
    if (Object.keys(changes).length === 0) {
      await existingTask.populate(
        projectPopulation(req.user._id)
      );

      return res.status(200).json({
        success: true,
        message: "No changes required",
        data: existingTask,
      });
    }

    const previousStatus = existingTask.status;

    const nextStatus =
      changes.status ?? existingTask.status;

    if (nextStatus === "completed") {
      changes.completedAt =
        previousStatus === "completed" &&
        existingTask.completedAt
          ? existingTask.completedAt
          : new Date();
    } else {
      changes.completedAt = null;
    }

    // Optimistic concurrency protection
    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        __v: existingTask.__v,
      },
      {
        $set: changes,
        $inc: {
          __v: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate(projectPopulation(req.user._id));

    if (!updatedTask) {
      const stillExists = await Task.exists({
        _id: id,
        user: req.user._id,
      });

      if (!stillExists) {
        return sendError(
          res,
          404,
          "Task not found"
        );
      }

      return sendError(
        res,
        409,
        "Task was modified by another request. Please refresh and try again."
      );
    }

    const becameCompleted =
      previousStatus !== "completed" &&
      updatedTask.status === "completed";

    await createNotificationSafely({
      user: req.user._id,

      title: becameCompleted
        ? "Task completed"
        : "Task updated",

      message: becameCompleted
        ? `Great work! You completed "${updatedTask.title}".`
        : `Your task "${updatedTask.title}" was updated.`,

      type: becameCompleted
        ? "task_completed"
        : "task_updated",

      entityType: "task",
      entityId: updatedTask._id,
    });

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updatedTask,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// DELETE TASK
// ==========================================

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "Invalid task ID"
      );
    }

    const task = await Task.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!task) {
      return sendError(
        res,
        404,
        "Task not found"
      );
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};
