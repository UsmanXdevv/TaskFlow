
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    type: {
      type: String,
      enum: [
        "task_created",
        "task_updated",
        "task_completed",
        "project_created",
        "project_updated",
        "system",
      ],
      default: "system",
      required: true,
    },

    entityType: {
      type: String,
      enum: ["task", "project", null],
      default: null,
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    isRead: {
      type: Boolean,
      default: false,
      required: true,
    },

    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Maintain notification data consistency
notificationSchema.pre("validate", function () {
  if (this.isRead) {
    if (!this.readAt) {
      this.readAt = new Date();
    }
  } else {
    this.readAt = null;
  }

  if (this.entityType && !this.entityId) {
    this.invalidate(
      "entityId",
      "Entity ID is required when entity type is provided"
    );
  }

  if (this.entityId && !this.entityType) {
    this.invalidate(
      "entityType",
      "Entity type is required when entity ID is provided"
    );
  }
});

// All notifications sorted by creation date
notificationSchema.index({
  user: 1,
  createdAt: -1,
});

// Read/unread filtering and sorting
notificationSchema.index({
  user: 1,
  isRead: 1,
  createdAt: -1,
});

const Notification =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);

export default Notification;
