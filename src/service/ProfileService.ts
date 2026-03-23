import api from "../api/api";

class ProfileService {

  async getProfile(userId: string) {

    const res = await api.get(`/profile/${userId}`);
    return res.data;
  }

  async updateProfile(userId: string, payload: any) {

    const res = await api.put(`/profile/${userId}`, payload);
    return res.data;
  }

  async deleteProfile(userId: string) {

    const res = await api.delete(`/profile/${userId}`);
    return res.data;
  }
}

export default new ProfileService();