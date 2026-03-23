import { Platform, ToastAndroid } from "react-native";
import RNFS from "react-native-fs";
import api from "../api/api";

class PortfolioService {

  // ===============================
  // 🔹 GET DAILY PORTFOLIO DATA
  // ===============================
  async getDailyData() {
    try {

      const response = await api.get("/records/daily");

      return response.data;

    } catch (error: any) {

      console.log(
        "Daily Portfolio Error:",
        error?.response?.data || error.message
      );

      throw new Error(
        error?.response?.data?.message ||
        "Failed to fetch daily portfolio"
      );
    }
  }

  // ===============================
  // 🔹 GET MONTHLY PORTFOLIO DATA
  // ===============================
  async getMonthlyData() {
    try {

      const response = await api.get("/records/monthly");

      return response.data;

    } catch (error: any) {

      console.log(
        "Monthly Portfolio Error:",
        error?.response?.data || error.message
      );

      throw new Error(
        error?.response?.data?.message ||
        "Failed to fetch monthly portfolio"
      );
    }
  }

   // ===============================
  // 🔹 PREVIEW DAILY DATA (3 USERS)
  // ===============================
  async getPreviewDailyData() {

    try {

      const response =
        await api.get("/public/portfolio/daily");

      return response.data;

    } catch (error:any) {

      console.log(
        "Preview Daily Error:",
        error?.response?.data || error.message
      );

      throw new Error(
        "Failed to fetch preview daily portfolio"
      );
    }
  }

  // ===============================
  // 🔹 PREVIEW MONTHLY DATA (3 USERS)
  // ===============================
  async getPreviewMonthlyData() {

    try {

      const response =
        await api.get("/public/portfolio/monthly");

      return response.data;

    } catch (error:any) {

      console.log(
        "Preview Monthly Error:",
        error?.response?.data || error.message
      );

      throw new Error(
        "Failed to fetch preview monthly portfolio"
      );
    }
  }

  // ===============================
  // 🔹 DOWNLOAD SUMMARY FILE
  // ===============================
  async downloadSummaryFile(
    username: string,
    viewMode: "WEEKLY" | "MONTHLY",
    format: "pdf" | "excel" | "word",
    selectedMonth?: string
  ) {

    if (Platform.OS !== "android") {
      throw new Error("Download supported only on Android");
    }

    try {

      ToastAndroid.show("Downloading file...", ToastAndroid.SHORT);

      // file extension
      const extension =
        format === "pdf"
          ? "pdf"
          : format === "excel"
          ? "xlsx"
          : "docx";

      let url = "";

      // ===== WEEKLY DOWNLOAD =====
      if (viewMode === "WEEKLY") {

        if (!selectedMonth) {
          throw new Error("selectedMonth required");
        }

        url = `/summary/download?user=${encodeURIComponent(
          username
        )}&month=${encodeURIComponent(selectedMonth)}&format=${format}`;

      } else {

        // ===== MONTHLY DOWNLOAD =====
        url = `/summary/download?user=${encodeURIComponent(
          username
        )}&months=5&format=${format}`;
      }

      const fileName =
        viewMode === "WEEKLY"
          ? `${username}_${selectedMonth}_summary.${extension}`
          : `${username}_5_months_summary.${extension}`;

      const filePath = `${RNFS.DownloadDirectoryPath}/${fileName}`;

      const result = await RNFS.downloadFile({
        fromUrl: api.defaults.baseURL + url,
        toFile: filePath,
        headers: Object.entries(api.defaults.headers.common || {}).reduce(
          (acc, [key, value]) => {
            if (value !== undefined) {
              acc[key] = String(value);
            }
            return acc;
          },
          {} as Record<string, string>
        ),
      }).promise;

      if (result.statusCode === 200) {

        ToastAndroid.show("Download Successful ✅", ToastAndroid.LONG);

        console.log("File saved at:", filePath);

        return filePath;

      } else {

        throw new Error("Server returned error");

      }

    } catch (error: any) {

      console.log(
        "Download Error:",
        error?.response?.data || error.message
      );

      ToastAndroid.show("Download Failed ❌", ToastAndroid.SHORT);

      throw new Error(
        error?.response?.data?.message ||
        "File download failed"
      );
    }
  }

}

export default new PortfolioService();