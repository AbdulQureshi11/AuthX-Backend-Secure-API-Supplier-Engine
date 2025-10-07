import Log from "./logModel.js";

class LogService {
  // Insert new log
  async insertLog(logData) {
    try {
      const log = await Log.create(logData);
      return log;
    } catch (err) {
      console.error("Log insert failed:", err.message);
      return null;
    }
  }

  // Fetch logs by filters
  async getLogsByFilters(filters) {
    try {
      return await Log.find(filters).sort({ createdAt: -1 });
    } catch (err) {
      console.error("Fetch logs failed:", err.message);
      return [];
    }
  }

  // Fetch log by ID (only within same org)
  async getLogById(id, orgId) {
    try {
      return await Log.findOne({ _id: id, orgId });
    } catch (err) {
      console.error("Fetch log by ID failed:", err.message);
      return null;
    }
  }
}

export default new LogService();
