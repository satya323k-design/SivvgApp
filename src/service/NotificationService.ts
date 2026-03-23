import api from "../api/api";

class NotificationService {

  async getAllNotifications() {

    try {

      const res = await api.get("/notifications");
      return res.data;

    } catch (error: any) {

      console.log("Notification Error:", error?.response?.data);

      throw new Error(
        error?.response?.data?.message || "Failed to fetch notifications"
      );
    }

  }

}

export default new NotificationService();