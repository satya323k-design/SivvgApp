import api from "../api/api";

export type ContactType = "CALLBACK" | "EMAIL" | "CHAT";

class ContactService {

  async sendContactRequest(type: ContactType, message: string) {

    try {

      const res = await api.post("/contact", {
        type,
        message
      });

      return res.data;

    } catch (error: any) {

      console.log("Contact API Error:", error?.response?.data);

      throw new Error(
        error?.response?.data?.message || "Failed to send request"
      );
    }

  }

}

export default new ContactService();