
import mongoose from "mongoose";
import Notification from "../models/Notification.js";

const sendError = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

const isValidId = (id) =>
  mongoose.isObjectIdOrHexString(id);

const parsePositiveInteger = (value, fallback, max) => {
  if (value === undefined) return fallback;

  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value)
  ) {
    return null;
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number > max
  ) {
    return null;
  }

  return number;
};

// GET /api/v1/notifications
export const getNotifications = async (req, res, next) => {
  try {
    const page = parsePositiveInteger(
      req.query.page,
      1,
      100000
    );

    const limit = parsePositiveInteger(
      req.query.limit,
      10,
      50
    );

    if (page === null || limit === null) {
      return sendError(
        res,
        400,
        "Invalid pagination parameters"
      );
    }

    const filter = {
      user: req.user._id,
    };

    if (req.query.isRead !== undefined) {
      if (!["true", "false"].includes(req.query.isRead)) {
        return sendError(
          res,
          400,
          "isRead must be true or false"
        );
      }

      filter.isRead = req.query.isRead === "true";
    }

    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] =
      await Promise.all([
        Notification.find(filter)
          .sort({
            createdAt: -1,
            _id: -1,
          })
          .skip(skip)
          .limit(limit)
          .lean(),

        Notification.countDocuments(filter),

        Notification.countDocuments({
          user: req.user._id,
          isRead: false,
        }),
      ]);

    return res.status(200).json({
      success: true,
      data: notifications,
      unreadCount,
      total,
      totalPages: Math.ceil(total / limit),
      page,
      limit,
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/v1/notifications/unread-count
export const getUnreadCount = async (req, res, next) => {
  try {
    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      data: {
        unreadCount,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// PATCH /api/v1/notifications/:id/read
export const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "Invalid notification ID"
      );
    }

    const filter = {
      _id: id,
      user: req.user._id,
    };

    // Only update unread notifications.
    let notification = await Notification.findOneAndUpdate(
      {
        ...filter,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    // Preserve the original readAt on repeated requests.
    if (!notification) {
      notification = await Notification.findOne(filter);
    }

    if (!notification) {
      return sendError(
        res,
        404,
        "Notification not found"
      );
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    return next(error);
  }
};

// PATCH /api/v1/notifications/read-all
export const markAllAsRead = async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      {
        user: req.user._id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
      {
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      data: {
        modifiedCount: result.modifiedCount,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/v1/notifications/:id
export const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "Invalid notification ID"
      );
    }

    const notification = await Notification.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!notification) {
      return sendError(
        res,
        404,
        "Notification not found"
      );
    }

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};
