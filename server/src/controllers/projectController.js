
import mongoose from "mongoose";

import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Notification from "../models/Notification.js";

const ALLOWED_FIELDS = [
  "name",
  "description",
  "status",
  "priority",
  "startDate",
  "dueDate",
];

const VALID_STATUSES = [
  "planning",
  "active",
  "on-hold",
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

// Extract and normalize permitted fields
const cleanProjectData = (body) => {
  const data = {};

  for (const field of ALLOWED_FIELDS) {
    if (hasField(body, field)) {
      data[field] = body[field];
    }
  }

  if (typeof data.name === "string") {
    data.name = data.name.trim();
  }

  if (typeof data.description === "string") {
    data.description = data.description.trim();
  }

  for (const field of ["startDate", "dueDate"]) {
    if (data[field] === "") {
      data[field] = null;
    }
  }

  return data;
};

// Validate and normalize date values
const validateDates = (data) => {
  for (const field of ["startDate", "dueDate"]) {
    const value = data[field];

    if (value === undefined || value === null) {
      continue;
    }

    if (
      typeof value !== "string" &&
      typeof value !== "number" &&
      !(value instanceof Date)
    ) {
      return `Invalid ${field}`;
    }

    if (
      typeof value === "number" &&
      !Number.isFinite(value)
    ) {
      return `Invalid ${field}`;
    }

    if (typeof value === "string") {
      const match = value.match(
        /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/
      );

      if (!match) {
        return `${field} must use ISO date format`;
      }

      const calendarDate = new Date(
        `${match[1]}-${match[2]}-${match[3]}T00:00:00.000Z`
      );

      if (
        Number.isNaN(calendarDate.getTime()) ||
        calendarDate.getUTCFullYear() !== Number(match[1]) ||
        calendarDate.getUTCMonth() + 1 !== Number(match[2]) ||
        calendarDate.getUTCDate() !== Number(match[3])
      ) {
        return `Invalid ${field}`;
      }
    }

    const date = new Date(value);

    if (
      Number.isNaN(date.getTime()) ||
      date.getUTCFullYear() < 1 ||
      date.getUTCFullYear() > 9999
    ) {
      return `Invalid ${field}`;
    }

    data[field] = date;
  }

  if (
    data.startDate &&
    data.dueDate &&
    data.startDate > data.dueDate
  ) {
    return "Due date cannot be earlier than start date";
  }

  return null;
};

// Validate project fields
const validateProjectData = (data, isCreate = false) => {
  if (isCreate || hasField(data, "name")) {
    if (
      typeof data.name !== "string" ||
      data.name.length < 3 ||
      data.name.length > 80
    ) {
      return "Project name must be between 3 and 80 characters";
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
    hasField(data, "status") &&
    !VALID_STATUSES.includes(data.status)
  ) {
    return "Invalid project status";
  }

  if (
    hasField(data, "priority") &&
    !VALID_PRIORITIES.includes(data.priority)
  ) {
    return "Invalid project priority";
  }

  return validateDates(data);
};

// Compare existing and incoming values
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

  return current === incoming;
};

// Best-effort notification creation
const createNotificationSafely = async (data) => {
  try {
    await Notification.create(data);
  } catch (error) {
    console.error(
      "Project notification creation failed:",
      error.message
    );
  }
};

// ==========================================
// CREATE PROJECT
// ==========================================

export const createProject = async (req, res, next) => {
  try {
    if (!isValidBody(req.body)) {
      return sendError(
        res,
        400,
        "Invalid request body"
      );
    }

    const data = cleanProjectData(req.body);

    const validationError = validateProjectData(
      data,
      true
    );

    if (validationError) {
      return sendError(res, 400, validationError);
    }

    const project = await Project.create({
      ...data,
      user: req.user._id,
    });

    await createNotificationSafely({
      user: req.user._id,
      title: "Project created",
      message: `Your project "${project.name}" was created successfully.`,
      type: "project_created",
      entityType: "project",
      entityId: project._id,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// GET ALL PROJECTS
// ==========================================

export const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      user: req.user._id,
    })
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .lean();

    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// GET SINGLE PROJECT
// ==========================================

export const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "Invalid project ID"
      );
    }

    const project = await Project.findOne({
      _id: id,
      user: req.user._id,
    }).lean();

    if (!project) {
      return sendError(
        res,
        404,
        "Project not found"
      );
    }

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// UPDATE PROJECT
// ==========================================

export const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "Invalid project ID"
      );
    }

    if (!isValidBody(req.body)) {
      return sendError(
        res,
        400,
        "Invalid request body"
      );
    }

    const data = cleanProjectData(req.body);

    if (Object.keys(data).length === 0) {
      return sendError(
        res,
        400,
        "No valid project fields provided"
      );
    }

    const validationError = validateProjectData(data);

    if (validationError) {
      return sendError(res, 400, validationError);
    }

    const existingProject = await Project.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!existingProject) {
      return sendError(
        res,
        404,
        "Project not found"
      );
    }

    // Validate new dates against existing dates
    const combinedDates = {
      startDate: hasField(data, "startDate")
        ? data.startDate
        : existingProject.startDate,

      dueDate: hasField(data, "dueDate")
        ? data.dueDate
        : existingProject.dueDate,
    };

    const dateError = validateDates(combinedDates);

    if (dateError) {
      return sendError(res, 400, dateError);
    }

    // Keep only changed fields
    const changes = {};

    for (const [field, value] of Object.entries(data)) {
      if (!valuesAreEqual(existingProject[field], value)) {
        changes[field] = value;
      }
    }

    // Prevent unnecessary writes and notifications
    if (Object.keys(changes).length === 0) {
      return res.status(200).json({
        success: true,
        message: "No changes required",
        data: existingProject,
      });
    }

    // Optimistic concurrency protection
    const project = await Project.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        __v: existingProject.__v,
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
    );

    if (!project) {
      const stillExists = await Project.exists({
        _id: id,
        user: req.user._id,
      });

      if (!stillExists) {
        return sendError(
          res,
          404,
          "Project not found"
        );
      }

      return sendError(
        res,
        409,
        "Project was modified by another request. Please refresh and try again."
      );
    }

    await createNotificationSafely({
      user: req.user._id,
      title: "Project updated",
      message: `Your project "${project.name}" was updated.`,
      type: "project_updated",
      entityType: "project",
      entityId: project._id,
    });

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// DELETE PROJECT
// ==========================================

export const deleteProject = async (req, res, next) => {
  let session;

  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "Invalid project ID"
      );
    }

    session = await mongoose.startSession();

    let deletedProject = null;

    await session.withTransaction(async () => {
      deletedProject = await Project.findOneAndDelete(
        {
          _id: id,
          user: req.user._id,
        },
        { session }
      );

      if (!deletedProject) {
        return;
      }

      // Preserve tasks and remove project association
      await Task.updateMany(
        {
          project: deletedProject._id,
          user: req.user._id,
        },
        {
          $set: {
            project: null,
          },
          $inc: {
            __v: 1,
          },
        },
        {
          session,
          runValidators: true,
        }
      );
    });

    if (!deletedProject) {
      return sendError(
        res,
        404,
        "Project not found"
      );
    }

    return res.status(200).json({
      success: true,
      message:
        "Project deleted successfully. Associated tasks were unassigned.",
    });
  } catch (error) {
    return next(error);
  } finally {
    if (session) {
      try {
        await session.endSession();
      } catch (error) {
        console.error(
          "Project deletion session cleanup failed:",
          error.message
        );
      }
    }
  }
};
