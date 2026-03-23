import AsyncStorage from "@react-native-async-storage/async-storage";

import api from "../api/api";
import {
  saveAccessToken,
  saveRefreshToken,
  getRefreshToken,
  clearTokens,
} from "../utils/storage";
import { RegisterRequest } from "../types/authtypes";
import axios from "axios";
import Config from "react-native-config";

const BASE_URL = Config.API_URL;

class AuthService {
  clearSession() {
    throw new Error("Method not implemented.");
  }

  // ================= REGISTER =================
async register(data: RegisterRequest) {
  console.log("Register API Calling:", data);
  return api.post("/auth/user-register", data);
  
}

  // ================= LOGIN (SEND OTP) =================
  async login(data: { userId: string; password: string }) {
    const response = await api.post("/auth/login", data);


    return response.data;
  }
async verifyOtp(data: { userId: string; otp: string }) {
  try {

    const response = await api.post("/auth/verify-otp", data);

    console.log("OTP RESPONSE:", response.data);

    // 🔥 FIX HERE
    const accessToken = response.data.accessToken;
    const refreshToken = response.data.refreshToken;

    await saveAccessToken(accessToken);

    if (refreshToken) {
      await saveRefreshToken(refreshToken);
    }

    return {
      success: true,
      data: response.data
    };

  } catch (error: any) {

    console.log("OTP ERROR:", error?.response?.data);

    return {
      success: false,
      message: error?.response?.data?.message || "Invalid OTP"
    };
  }
}
  // ================= RESEND OTP =================
  async resendOtp(data: { userId: string }) {
    const response = await api.post("/auth/resend-otp", data);
    return response.data;
  }

  // ================= FORGOT SEND OTP =================
  async sendForgotOtp(data: { emailorphoneNumber: string }) {
    const response = await api.post("/auth/forgot/send-otp", data);
    return response.data;
  }

  // ================= RESET PASSWORD =================
  async resetPassword(data: {
    userId: string;
    newPassword: string;
    confirmPassword: string;
  }) {
    const response = await api.post("/auth/forgot/reset-password", data);
    return response.data;
  }

  // ================= MANUAL REFRESH =================
  async refreshToken() {

    const storedRefreshToken = await getRefreshToken();

    if (!storedRefreshToken) {
      throw new Error("No refresh token found");
    }

    const response = await axios.post(
      `${BASE_URL}/auth/refresh`,
      { refreshToken: storedRefreshToken }
    );

    const {
      accessToken,
      refreshToken: newRefreshToken
    } = response.data;

    await saveAccessToken(accessToken);

    if (newRefreshToken) {
      await saveRefreshToken(newRefreshToken);
    }

    return accessToken;
  }

  // ================= LOGOUT =================
  async logout() {

    try {

      const userId = await AsyncStorage.getItem("USER_ID");

      if (userId) {
        await api.post("/auth/logout", { userId });
      }

      await clearTokens();

      await AsyncStorage.removeItem("USER_ID");

      return { success: true };

    } catch (error) {

      await clearTokens();

      return { success: false };
    }
  }
}


export default new AuthService();