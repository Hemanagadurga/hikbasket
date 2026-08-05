const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Admin = require("../models/Admin");
const User = require("../models/User");

const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createToken = (adminId) => {
  return jwt.sign(
    {
      adminId,
      role: "admin",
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
// REGISTER ADMIN
// ========================================

const registerAdmin = async (
  req,
  res
) => {
  try {
    const {
      name,
      email,
      password,
      setupKey,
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
      !password ||
      !setupKey
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, email, password and setup key are required.",
      });
    }

    if (
      setupKey !==
      process.env.ADMIN_SETUP_KEY
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Invalid admin setup key.",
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

    // Registration is allowed only
    // if there is no admin yet
    const adminCount =
      await Admin.countDocuments();

    if (adminCount >= 1) {
      return res.status(403).json({
        success: false,
        message:
          "Admin registration is closed. An admin account already exists.",
      });
    }

    const existingAdmin =
      await Admin.findOne({
        email:
          normalizedEmail,
      });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message:
          "An admin account with this email already exists.",
      });
    }

    // Prevent customer email being
    // reused for admin account
    const existingUser =
      await User.findOne({
        email:
          normalizedEmail,
      });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "This email is already registered as a customer.",
      });
    }

    const hashedPassword =
      await bcrypt.hash(
        password,
        12
      );

    const admin =
      await Admin.create({
        name:
          cleanName,

        email:
          normalizedEmail,

        password:
          hashedPassword,
      });

    const token =
      createToken(
        admin._id
      );

    return res.status(201).json({
      success: true,
      message:
        "Admin account created successfully.",

      token,

      admin: {
        id:
          admin._id,

        name:
          admin.name,

        email:
          admin.email,
      },
    });
  } catch (error) {
    console.error(
      "Register admin error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "An admin account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to create the admin account.",
    });
  }
};

// ========================================
// LOGIN ADMIN
// ========================================

const loginAdmin = async (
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

    const admin =
      await Admin.findOne({
        email:
          normalizedEmail,
      });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password.",
      });
    }

    const isPasswordCorrect =
      await bcrypt.compare(
        password,
        admin.password
      );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password.",
      });
    }

    const token =
      createToken(
        admin._id
      );

    return res.status(200).json({
      success: true,
      message:
        "Login successful.",

      token,

      admin: {
        id:
          admin._id,

        name:
          admin.name,

        email:
          admin.email,
      },
    });
  } catch (error) {
    console.error(
      "Admin login error:",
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
  registerAdmin,
  loginAdmin,
};