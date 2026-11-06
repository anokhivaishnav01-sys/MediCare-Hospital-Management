const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");

const {
  sendRegistrationEmail,
  sendPasswordResetEmail,
} = require("../config/mailer");

const { getNextPatientNumber } = require("./patientController");


/*
====================================================
ACCESS TOKEN
====================================================
*/

const generateAccessToken = (user) =>
  jwt.sign(
    {
      id: user._id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRE || "15m",
    }
  );


/*
====================================================
REFRESH TOKEN
====================================================
*/

const generateRefreshToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      tokenVersion: user.tokenVersion,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || "7d",
    }
  );


/*
====================================================
PUBLIC USER
====================================================
*/

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  avatar: user.avatar,
  department: user.department,
  employeeId: user.employeeId,
});


/*
====================================================
SEND TOKEN RESPONSE
====================================================
*/

const sendTokenResponse = (
  user,
  statusCode,
  res,
  message = "Success"
) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return res.status(statusCode).json({
    success: true,
    message,
    accessToken,
    refreshToken,
    user: publicUser(user),
  });
};


/*
====================================================
REGISTER
====================================================
*/

const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      specialization,
      qualification,
    } = req.body;

    /*
    Only patient and doctor can register themselves.
    Staff/admin accounts must be created by admin.
    */

    if (role && !["patient", "doctor"].includes(role)) {
      return res.status(403).json({
        success: false,
        message:
          "Staff and admin accounts must be created by an administrator.",
      });
    }

    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();

    /*
    Check duplicate email
    */

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    /*
    Create user
    */

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: role || "patient",
      phone,
      isActive: true,
    });

    /*
    Create patient record
    */

    if (user.role === "patient") {
      const patientNumber = await getNextPatientNumber();

      await Patient.create({
        userId: user._id,
        patientNumber,
      });
    }

    /*
    Create doctor record
    */

    if (user.role === "doctor") {
      await Doctor.create({
        userId: user._id,
        specialization: specialization || "General",
        qualification: qualification || "MBBS",
      });
    }

    /*
    Send welcome email in background.
    Registration should not fail just because SMTP
    takes time or has an issue.
    */

    sendRegistrationEmail({
      name: user.name,
      email: user.email,
      role: user.role,
      password,
    })
      .then(() => {
        console.log(
          `Welcome email sent to ${user.email}`
        );
      })
      .catch((emailError) => {
        console.error(
          "Welcome email failed:",
          emailError
        );
      });

    return res.status(201).json({
      success: true,
      emailSent: true,
      message:
        "Registration successful. Your MediCare account is ready to use. Welcome email is being sent.",
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};


/*
====================================================
LOGIN
====================================================
*/

const login = async (req, res, next) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    const { password } = req.body;

    const user = await User.findOne({
      email,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await user.comparePassword(
      password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message:
          "Account has been deactivated. Contact admin.",
      });
    }

    return sendTokenResponse(
      user,
      200,
      res,
      "Login successful"
    );
  } catch (error) {
    next(error);
  }
};


/*
====================================================
GET CURRENT USER
====================================================
*/

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(
      req.user._id
    );

    res.json({
      success: true,
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};


/*
====================================================
UPDATE PASSWORD
====================================================
*/

const updatePassword = async (req, res, next) => {
  try {
    const {
      currentPassword,
      newPassword,
    } = req.body;

    const user = await User.findById(
      req.user._id
    ).select("+password");

    const isMatch = await user.comparePassword(
      currentPassword
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = newPassword;

    user.tokenVersion += 1;

    await user.save();

    return sendTokenResponse(
      user,
      200,
      res,
      "Password updated successfully"
    );
  } catch (error) {
    next(error);
  }
};


/*
====================================================
REFRESH TOKEN
====================================================
*/

const refresh = async (req, res, next) => {
  try {
    const token =
      req.body?.refreshToken ||
      req.get("x-refresh-token") ||
      req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No refresh token provided",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET
      );
    } catch {
      return res.status(401).json({
        success: false,
        message:
          "Refresh token invalid or expired",
      });
    }

    const user = await User.findById(
      decoded.id
    );

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message:
          "User not found or deactivated",
      });
    }

    if (
      decoded.tokenVersion !==
      user.tokenVersion
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Session has been revoked, please log in again",
      });
    }

    return sendTokenResponse(
      user,
      200,
      res,
      "Token refreshed"
    );
  } catch (error) {
    next(error);
  }
};


/*
====================================================
LOGOUT
====================================================
*/

const logout = async (req, res, next) => {
  try {
    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};


/*
====================================================
LOGOUT ALL DEVICES
====================================================
*/

const logoutAll = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(
      req.user._id,
      {
        $inc: {
          tokenVersion: 1,
        },
      }
    );

    res.json({
      success: true,
      message: "Logged out of all devices",
    });
  } catch (error) {
    next(error);
  }
};


/*
====================================================
CREATE STAFF
====================================================
*/

const createStaff = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      department,
      employeeId,
      specialization,
      qualification,
    } = req.body;

    const staffRoles = [
      "doctor",
      "receptionist",
      "nurse",
      "pharmacist",
      "lab-technician",
      "accountant",
    ];

    if (!staffRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role",
      });
    }

    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();

    if (
      await User.findOne({
        email: normalizedEmail,
      })
    ) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const temporaryPassword =
      password || "Welcome@123";

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: temporaryPassword,
      role,
      phone,
      department,
      employeeId,
      isActive: true,
    });

    /*
    Create doctor record if staff role is doctor
    */

    if (role === "doctor") {
      await Doctor.create({
        userId: user._id,
        specialization:
          specialization || "General",
        qualification:
          qualification || "MBBS",
        department,
      });
    }

    /*
    Send welcome email
    */

    try {
      await sendRegistrationEmail({
        name: user.name,
        email: user.email,
        role: user.role,
        password: temporaryPassword,
      });
    } catch (emailError) {
      console.error(
        "Staff welcome email failed:",
        emailError.message
      );
    }

    res.status(201).json({
      success: true,
      message: "Staff account created successfully",
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};


/*
====================================================
FORGOT PASSWORD
====================================================
*/

const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    /*
    Find user
    */

    const user = await User.findOne({
      email,
    }).select(
      "+resetPasswordToken +resetPasswordExpire"
    );

    /*
    Do not reveal whether the email exists.
    */

    if (!user) {
      return res.json({
        success: true,
        message:
          "If an account exists with this email, a password reset link has been sent.",
      });
    }

    /*
    Generate raw reset token
    */

    const raw = crypto
      .randomBytes(32)
      .toString("hex");

    /*
    Store hashed token in database
    */

    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(raw)
      .digest("hex");

    /*
    Token expires after 15 minutes
    */

    user.resetPasswordExpire =
      Date.now() + 15 * 60 * 1000;

    await user.save({
      validateBeforeSave: false,
    });

    /*
    Frontend reset URL
    */

    const frontendUrl =
      process.env.CLIENT_URL ||
      "http://localhost:5173";

    const resetLink =
      `${frontendUrl}/reset-password?token=${raw}`;

    /*
    Send reset email

    IMPORTANT:
    mailer.js expects:
    sendPasswordResetEmail(email, resetLink)
    */

    await sendPasswordResetEmail(
      user.email,
      resetLink
    );

    return res.json({
      success: true,
      message:
        "If an account exists with this email, a password reset link has been sent.",
    });
  } catch (error) {
    console.error(
      "Forgot password error:",
      error
    );

    next(error);
  }
};


/*
====================================================
RESET PASSWORD
====================================================
*/

const resetPassword = async (req, res, next) => {
  try {
    const token = req.body.token || "";

    /*
    Hash the token received from frontend
    */

    const hashed = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    /*
    Find user with valid token
    */

    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpire: {
        $gt: Date.now(),
      },
    }).select(
      "+resetPasswordToken +resetPasswordExpire"
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "Reset token is invalid or expired",
      });
    }

    /*
    Update password
    */

    user.password = req.body.password;

    /*
    Remove used reset token
    */

    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    /*
    Invalidate existing sessions
    */

    user.tokenVersion += 1;

    await user.save();

    return res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    next(error);
  }
};


/*
====================================================
EXPORTS
====================================================
*/

module.exports = {
  register,
  login,
  getMe,
  updatePassword,
  refresh,
  logout,
  logoutAll,
  createStaff,
  forgotPassword,
  resetPassword,
};