import LogService from "../features/logs/logService.js";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

const SENSITIVE_KEYS = [
  "password",
  "pass",
  "pwd",
  "token",
  "authorization",
  "auth",
  "secret",
  "accessToken",
  "refreshToken",
  "cardNumber",
  "cvv",
  "ssn",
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
        let orgId = req.user?.orgId || null;
        let userId = req.user?._id || null;

        try {
          if (!orgId && data?.user?.organization) {
            orgId =
              typeof data.user.organization === "object"
                ? data.user.organization._id || data.user.organization.id || null
                : data.user.organization;
          }
          if (!orgId && (data?.organization?._id || data?.organization?.id)) {
            orgId = data.organization._id || data.organization.id;
          }
          if (!userId && (data?.user?._id || data?.user?.id)) {
            userId = data.user._id || data.user.id;
          }
          if (!orgId && data?.token) {
            try {
              const decoded = jwt.decode(data.token);
              if (decoded?.orgId) orgId = decoded.orgId;
              if (!userId && decoded?.userId) userId = decoded.userId;
            } catch {
              
            }
          }
        } catch {
        }

        if (
          orgId &&
          (typeof orgId !== "string" ||
            !mongoose.Types.ObjectId.isValid(orgId))
        ) {
          orgId = null;
        }

        const safeRequest = {
          method: req.method,
          endpoint: req.originalUrl,
          ip: req.ip,
          params: sanitizeObject(req.params),
          query: sanitizeObject(req.query),
          body: sanitizeObject(req.body),
          headers: {
            "content-type": req.headers["content-type"],
            authorization: req.headers?.authorization ? "[REDACTED]" : undefined,
          },
        };

        let safeResponse;
        try {
          safeResponse = sanitizeObject(data);
          if (safeResponse?.token) safeResponse.token = "[REDACTED]";
          if (safeResponse?.user?.email)
            safeResponse.user.email = "[REDACTED]";
          if (safeResponse?.user?.password)
            safeResponse.user.password = "[REDACTED]";
        } catch {
          safeResponse = {
            message: "Response sanitize failed",
            rawType: typeof data,
          };
        }

        const details = {
          method: req.method,
          endpoint: req.originalUrl,
          ip: req.ip,
          params: safeRequest.params,
          query: safeRequest.query,
          request: safeRequest.body,
          response: safeResponse,
        };

        await LogService.insertLog({
          orgId,
          userId,
          action: action || req.method,
          entity: entity || "General",
          entityId: data?._id || data?.id || null,
          status: data?.success === false ? "failure" : "success",
          message: data?.message || "",
          details,
        });

        console.log(`Log saved: ${action} - ${entity}`);
      } catch (err) {
        console.error("Log create failed:", err.message);
      }

      return oldJson.apply(res, arguments);
    };

    next();
  };
};