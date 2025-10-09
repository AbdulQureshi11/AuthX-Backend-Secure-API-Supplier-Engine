import LogService from "../features/logs/logService.js";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

const SENSITIVE_KEYS = [
  "password", "pass", "pwd", "token", "authorization",
  "auth", "secret", "accessToken", "refreshToken",
  "cardNumber", "cvv", "ssn",
];

function sanitizeObject(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const copy = Array.isArray(obj) ? [...obj] : { ...obj };

  for (const key of Object.keys(copy)) {
    const lower = key.toLowerCase();
    if (SENSITIVE_KEYS.some((k) => lower.includes(k))) {
      copy[key] = "[REDACTED]";
      continue;
    }
    if (copy[key] && typeof copy[key] === "object") {
      copy[key] = sanitizeObject(copy[key]);
    }
  }
  return copy;
}

export const autoLogger = (action = "UNKNOWN_ACTION", entity = "General") => {
  return async (req, res, next) => {
    const oldJson = res.json;

    res.json = async function (data) {
      try {
        let orgId =
          req.user?.orgId?.toString?.() ||
          req.user?.organization?._id?.toString?.() ||
          req.user?.organization?.toString?.() ||
          null;

        let userId = req.user?._id?.toString?.() || null;
        let userName = req.user?.name || req.user?.email || null;

        if (["USER_LOGIN", "USER_REGISTER", "ADD_SUB_USER"].includes(action)) {
          if (data?.user) {
            userId = data.user._id || data.user.id || userId;
            userName = data.user.name || data.user.email || userName;

            if (!orgId && data.user.organization) {
              orgId =
                typeof data.user.organization === "object"
                  ? data.user.organization._id || data.user.organization.id
                  : data.user.organization;
            }
          }
          
          if (!orgId && data?.token) {
            try {
              const decoded = jwt.decode(data.token);
              if (decoded?.orgId) orgId = decoded.orgId;
              if (!userId && decoded?.userId) userId = decoded.userId;
            } catch (e) {
              console.warn("JWT decode failed:", e.message);
            }
          }
        }

        if (orgId && !mongoose.Types.ObjectId.isValid(orgId)) orgId = null;

        const safeRequest = {
          method: req.method,
          endpoint: req.originalUrl,
          ip: req.ip,
          params: sanitizeObject(req.params),
          query: sanitizeObject(req.query),
          body: sanitizeObject(req.body),
        };

        let safeResponse;
        try {
          safeResponse = sanitizeObject(data);
          if (safeResponse?.token) safeResponse.token = "[REDACTED]";
        } catch {
          safeResponse = { error: "Response sanitize failed" };
        }

        const details = {
          request: safeRequest,
          response: safeResponse,
          userName,
        };

        const message =
          action === "USER_LOGIN"
            ? "Login successful"
            : action === "USER_REGISTER"
            ? "User registered successfully"
            : data?.message || "";

        await LogService.insertLog({
          orgId,
          userId,
          action,
          entity,
          status: data?.success === false ? "failure" : "success",
          message,
          details,
        });

        console.log(
          `Log saved: ${action} by ${userName || userId || "Unknown User"}`
        );
      } catch (err) {
        console.error("Log create failed:", err.message);
      }

      return oldJson.apply(res, arguments);
    };

    next();
  };
};
