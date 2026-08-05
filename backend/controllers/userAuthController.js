const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Admin = require("../models/Admin");

const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createUserToken = (userId) => {
  return jwt.sign(
    {
      userId,
      role: "user",
    },
    process.env.JWT_SECRET,
    {
      expiresIn:
        process.env.JWT_EXPIRES_IN ||
        "7d",
    }
  );
};

// ========================================
// REGISTER CUSTOMER
// ========================================

const registerUser = async (
  req,
  res
) => {
  try {
    const {
      name,
      email,
      password,
    } = req.body;

    const cleanName =
      typeof name === "string"
        ? name.trim()
        : "";

    const normalizedEmail =
      typeof email === "string"
        ? email.trim().toLowerCase()
        : "";

    if (
      !cleanName ||
      !normalizedEmail ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, email and password are required.",
      });
    }

    if (
      cleanName.length < 2
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name must contain at least 2 characters.",
      });
    }

    if (
      !emailRegex.test(
        normalizedEmail
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid email address.",
      });
    }

    if (
      typeof password !==
        "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters.",
      });
    }

    const existingUser =
      await User.findOne({
        email:
          normalizedEmail,
      });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists.",
      });
    }

    // Prevent admin email being
    // registered as customer
    const existingAdmin =
      await Admin.findOne({
        email:
          normalizedEmail,
      });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message:
          "This email is reserved for administrator access.",
      });
    }

    const hashedPassword =
      await bcrypt.hash(
        password,
        12
      );

    const user =
      await User.create({
        name:
          cleanName,

        email:
          normalizedEmail,

        password:
          hashedPassword,
      });

    const token =
      createUserToken(
        user._id
      );

    return res.status(201).json({
      success: true,
      message:
        "Account created successfully.",

      token,

      user: {
        id:
          user._id,

        name:
          user.name,

        email:
          user.email,

        avatar:
          user.avatar,
      },
    });
  } catch (error) {
    console.error(
      "Register user error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to create account.",
    });
  }
};

// ========================================
// LOGIN CUSTOMER
// ========================================

const loginUser = async (
  req,
  res
) => {
  try {
    const {
      email,
      password,
    } = req.body;

    const normalizedEmail =
      typeof email === "string"
        ? email.trim().toLowerCase()
        : "";

    if (
      !normalizedEmail ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Email and password are required.",
      });
    }

    if (
      !emailRegex.test(
        normalizedEmail
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid email address.",
      });
    }

    const user =
      await User.findOne({
        email:
          normalizedEmail,
      });

    if (!user) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password.",
      });
    }

    if (!user.active) {
      return res.status(403).json({
        success: false,
        message:
          "This account is disabled.",
      });
    }

    const isPasswordCorrect =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password.",
      });
    }

    const token =
      createUserToken(
        user._id
      );

    return res.status(200).json({
      success: true,
      message:
        "Login successful.",

      token,

      user: {
        id:
          user._id,

        name:
          user.name,

        email:
          user.email,

        avatar:
          user.avatar,
      },
    });
  } catch (error) {
    console.error(
      "Login user error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to login.",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
};