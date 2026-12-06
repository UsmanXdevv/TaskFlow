
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const removeSensitiveFields = (doc, ret) => {
  delete ret.password;
  delete ret.__v;

  return ret;
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email cannot exceed 254 characters"],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,

      validate: {
        validator: function (value) {
          return (
            !this.isModified("password") ||
            Buffer.byteLength(value, "utf8") <= 72
          );
        },

        message: "Password cannot exceed 72 bytes",
      },
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      required: true,
    },
  },
  {
    timestamps: true,

    toJSON: {
      transform: removeSensitiveFields,
    },

    toObject: {
      transform: removeSensitiveFields,
    },
  }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  if (Buffer.byteLength(this.password, "utf8") > 72) {
    throw new Error("Password cannot exceed 72 bytes");
  }

  this.password = await bcrypt.hash(this.password, 12);
});

// Compare login password
userSchema.methods.comparePassword = async function (
  enteredPassword
) {
  if (
    typeof enteredPassword !== "string" ||
    !enteredPassword ||
    !this.password ||
    Buffer.byteLength(enteredPassword, "utf8") > 72
  ) {
    return false;
  }

  return bcrypt.compare(
    enteredPassword,
    this.password
  );
};

const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export default User;
