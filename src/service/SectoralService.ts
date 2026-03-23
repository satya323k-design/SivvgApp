import api from "../api/api";

class SectoralService {

  async getSectorCounts() {

    const res = await api.get("/sectors/type-count");
    return res.data;
  }

  async getTodaySectorCompanies(sectorType: string) {

    const res = await api.get("/sectors/companies", {
      params: { sectorType }
    });

    return res.data;
  }

}

export default new SectoralService();