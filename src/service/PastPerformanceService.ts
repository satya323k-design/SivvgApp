import api from "../api/api";

class PastPerformanceService {

  // =========================
  // 🔹 CATEGORY SUCCESS RATE
  // =========================
  async getCategoryPerformance(category: string) {
    try {

      const response = await api.get("/pastperformance/category", {
        params: { category },
      });

      return response.data;

    } catch (error: any) {

      console.log(
        "Category Performance Error:",
        error?.response?.data || error.message
      );

      throw error;
    }
  }

  // =========================
  // 🔹 1D / 1W / 1M TIPS
  // =========================
  async getTips(category: string, duration: "1D" | "1W" | "1M") {

    try {

      let endpoint = "";

      if (duration === "1D") endpoint = "/pastperformance/1d";
      if (duration === "1W") endpoint = "/pastperformance/1w";
      if (duration === "1M") endpoint = "/pastperformance/1m";

      const response = await api.get(endpoint, {
        params: { category },
      });

      return response.data;

    } catch (error: any) {

      console.log(
        "PastPerformance Tips Error:",
        error?.response?.data || error.message
      );

      throw error;
    }
  }

  // =========================
  // 🔹 CUSTOM DATE RANGE
  // =========================
  async getTipsByDate(category: string, from: string, to: string) {

    try {

      const response = await api.get("/pastperformance/by-date", {
        params: {
          category: category.toUpperCase(),
          from,
          to,
        },
      });

      return response.data;

    } catch (error: any) {

      console.log(
        "PastPerformance Date Error:",
        error?.response?.data || error.message
      );

      throw error;
    }
  }
}

export default new PastPerformanceService();