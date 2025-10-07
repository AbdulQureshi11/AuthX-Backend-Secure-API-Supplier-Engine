// src/features/supplier/supplierService.js
import Supplier from "./supplierModel.js";
import axios from "axios";

class SupplierService {
  async createSupplier(data) {
    return await Supplier.create(data);
  }

  async getSuppliersByOrg(orgId) {
    return await Supplier.find({ orgId });
  }

  async getSupplierById(id, orgId) {
    return await Supplier.findOne({ _id: id, orgId });
  }

  async updateSupplier(id, orgId, updateData) {
    return await Supplier.findOneAndUpdate({ _id: id, orgId }, updateData, { new: true });
  }

  async deleteSupplier(id, orgId) {
    return await Supplier.findOneAndDelete({ _id: id, orgId });
  }

  // Parallel Supplier Calls + Standardized Response
  async callSuppliers(orgId, requestData) {
    const suppliers = await Supplier.find({ orgId, status: "active" });

    if (!suppliers.length) {
      return [{ success: false, message: "No active suppliers found" }];
    }

    const promises = suppliers.map((s) =>
      axios
        .post(s.endpoint, requestData, {
          auth: { username: s.username, password: s.password },
        })
        .then((res) => this.normalizeResponse(s, res.data, true))
        .catch((err) =>
          this.normalizeResponse(s, { error: err.message }, false)
        )
    );

    const results = await Promise.allSettled(promises);

    return results.map((r) =>
      r.status === "fulfilled"
        ? r.value
        : { success: false, error: r.reason }
    );
  }

  normalizeResponse(supplier, rawData, success) {
    let flights = [];
    let hotels = [];

    // Example: Map response based on supplier/apiType
    switch (supplier.apiType) {
      case "amadeus":
        flights = rawData.data?.flights || [];
        hotels = rawData.data?.hotels || [];
        break;
      case "sabre":
        flights = rawData.FlightOptions || [];
        hotels = rawData.HotelOptions || [];
        break;
      case "travelport":
        flights = rawData.results?.flights || [];
        hotels = rawData.results?.hotels || [];
        break;
      default:
        flights = rawData.flights || [];
        hotels = rawData.hotels || [];
        break;
    }

    return {
      supplierId: supplier._id,
      name: supplier.name,
      apiType: supplier.apiType,
      success,
      flights,
      hotels,
      error: success ? null : rawData.error || "Unknown error",
      meta: {
        endpoint: supplier.endpoint,
        priority: supplier.priority,
        receivedAt: new Date(),
        raw: rawData,
      },
    };
  }
}

export default new SupplierService();
