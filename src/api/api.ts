import axios, { InternalAxiosRequestConfig } from "axios";
import Config from "react-native-config";
import {
  getAccessToken,
  getRefreshToken,
  saveAccessToken,
  saveRefreshToken,
  clearTokens,
} from "../utils/storage";

const BASE_URL = Config.API_URL;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers:{
    "Content-Type":"application/json"
  }
});


let isRefreshing = false;
let failedQueue:any[] = [];
api.interceptors.request.use(async config => {

  const token = await getAccessToken();

  if(token && !config.url?.includes("/auth/refresh")){
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

const processQueue = (error:any, token:string|null = null) => {

  failedQueue.forEach(p => {
    if(error){
      p.reject(error);
    }else{
      p.resolve(token);
    }
  });

  failedQueue = [];
};
// ================= RESPONSE INTERCEPTOR =================

 api.interceptors.response.use(
  response => response,

  async error => {

    const originalRequest:any = error.config;

    if(error.response?.status === 401 && !originalRequest._retry){

      if(isRefreshing){

        return new Promise((resolve,reject)=>{
          failedQueue.push({resolve,reject});
        })
        .then(token=>{
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch(err => Promise.reject(err));

      }

      originalRequest._retry = true;
      isRefreshing = true;

      try{

        const refreshToken = await getRefreshToken();

        const response = await axios.post(
          `${BASE_URL}/auth/refresh`,
          { refreshToken }
        );

        const {accessToken,refreshToken:newRefreshToken} = response.data;

        await saveAccessToken(accessToken);
        await saveRefreshToken(newRefreshToken);

        processQueue(null,accessToken);

        originalRequest.headers.Authorization =
          `Bearer ${accessToken}`;

        return api(originalRequest);

      }catch(err){

        processQueue(err,null);

        await clearTokens();

        return Promise.reject(err);

      }finally{
        isRefreshing = false;
      }

    }

    return Promise.reject(error);
});

export default api;