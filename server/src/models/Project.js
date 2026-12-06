
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      minlength: [3, "Name must be at least 3 characters"],
      maxlength: [80, "Name cannot exceed 80 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },

    status: {
      type: String,
      enum: [
        "planning",
        "active",
        "on-hold",
        "completed",
      ],
      default: "planning",
      required: true,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
      required: true,
    },

    startDate: {
      type: Date,
      default: null,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Project must belong to a user"],
    },
  },
  {
    timestamps: true,
  }
);

// Validate project date relationship
projectSchema.pre("validate", function () {
  if (
    this.startDate &&
    this.dueDate &&
    this.startDate > this.dueDate
  ) {
    this.invalidate(
      "dueDate",
      "Due date cannot be earlier than start date"
    );
  }
});

// User-scoped project listing
projectSchema.index({
  user: 1,
  createdAt: -1,
});

const Project =
  mongoose.models.Project ||
  mongoose.model("Project", projectSchema);

export default Project;
