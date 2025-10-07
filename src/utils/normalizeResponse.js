export function normalizeSearchResult(supplierName, raw) {
    return {
      supplier: supplierName,
      reference: raw?.pnr || raw?.ticketNo || raw?.id || null,
      amount: raw?.price || raw?.amount || null,
      currency: raw?.currency || 'USD',
      meta: raw
    };
  }
  