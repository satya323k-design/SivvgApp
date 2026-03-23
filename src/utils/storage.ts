import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCESS_TOKEN = "@APP_ACCESS_TOKEN";
const REFRESH_TOKEN = "@APP_REFRESH_TOKEN";

export const saveAccessToken = async (token: string) => {
  await AsyncStorage.setItem(ACCESS_TOKEN, token);
};

export const saveRefreshToken = async (token: string) => {
  await AsyncStorage.setItem(REFRESH_TOKEN, token);
};

export const getAccessToken = async () => {
  return AsyncStorage.getItem(ACCESS_TOKEN);
};

export const getRefreshToken = async () => {
  return AsyncStorage.getItem(REFRESH_TOKEN);
};

export const clearTokens = async () => {
  await AsyncStorage.multiRemove([
    ACCESS_TOKEN,
    REFRESH_TOKEN,
  ]);
};