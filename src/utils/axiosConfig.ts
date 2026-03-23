import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AuthService from "../service/AuthService";
import { CommonActions } from "@react-navigation/native";

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

export const setupAxiosInterceptors = (navigation: any) => {

  axios.interceptors.request.use(
    async (config) => {

      const token = await AsyncStorage.getItem("ACCESS_TOKEN");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  axios.interceptors.response.use(
    response => response,

    async (error) => {

      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {

        if (isRefreshing) {

          return new Promise((resolve, reject) => {

            failedQueue.push({ resolve, reject });

          }).then((token) => {

            originalRequest.headers.Authorization = `Bearer ${token}`;
            return axios(originalRequest);

          }).catch(err => Promise.reject(err));

        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {

          console.log("Refreshing token...");

          const newAccessToken = await AuthService.refreshToken();

          await AsyncStorage.setItem("ACCESS_TOKEN", newAccessToken);

          processQueue(null, newAccessToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          return axios(originalRequest);

        } catch (refreshError) {

          processQueue(refreshError, null);

          await AuthService.clearSession();

          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: "Login" }],
            })
          );

          return Promise.reject(refreshError);

        } finally {

          isRefreshing = false;

        }
      }

      return Promise.reject(error);
    }
  );
};