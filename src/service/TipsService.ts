import api from "../api/api";

class TipsService {

  async getTips(category: "EQUITY" | "FUTURES" | "OPTIONS") {

    try {

      const response = await api.get("/tips/tips", {
        params: { category }
      });

      const data = response.data;

      // 🔹 API success but no tips
      if (!data || data.length === 0) {
        return {
          success: true,
          message: "Today No Tips",
          data: []
        };
      }

      return {
        success: true,
        data
      };

    } catch (error: any) {

      console.log("Tips Error:", error?.response?.data || error.message);

      return {
        success: false,
        message: "Equity Fetch Failed"
      };
    }
  }

}

export default new TipsService();