const jwt = require("jsonwebtoken");

const Admin = require("../models/Admin");
const User = require("../models/User");

// ========================================
// PROTECT ADMIN ROUTES
// ========================================

const protectAdmin = async (
  req,
  res,
  next
) => {
  try {
    const authHeader =
      req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Not authorized. Token missing.",
      });
    }

    const token =
      authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (
      decoded.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Admin access required.",
      });
    }

    const admin =
      await Admin.findById(
        decoded.adminId
      ).select("-password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message:
          "Admin account not found.",
      });
    }

    req.admin = admin;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        "Not authorized. Invalid or expired token.",
    });
  }
};

// ========================================
// PROTECT CUSTOMER ROUTES
// ========================================

const protectUser = async (
  req,
  res,
  next
) => {
  try {
    const authHeader =
      req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Not authorized. User token missing.",
      });
    }

    const token =
      authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (
      decoded.role !== "user"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "User access required.",
      });
    }

    const user =
      await User.findById(
        decoded.userId
      ).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message:
          "User account not found.",
      });
    }

    if (!user.active) {
      return res.status(403).json({
        success: false,
        message:
          "User account is disabled.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        "Not authorized. Invalid or expired user token.",
    });
  }
};

module.exports = {
  protectAdmin,
  protectUser,
};