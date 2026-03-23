import messaging from "@react-native-firebase/messaging";
import api from "../api/api"; // your axios interceptor instance
import { getAccessToken } from "../utils/storage";

class FCMService {

  // 🔹 Request notification permission
  async requestPermission() {
    const authStatus = await messaging().requestPermission();

    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log("✅ Notification permission granted");
    }
  }

  // // 🔹 Register device token to backend
  // async registerToken() {

  //   try {

  //     const fcmToken = await messaging().getToken();

  //     if (!fcmToken) return;

  //     console.log("📱 FCM TOKEN:", fcmToken);

  //     const accessToken = await getAccessToken();

  //     if (!accessToken) {
  //       console.log("⚠️ No auth token found, skipping FCM register");
  //       return;
  //     }

  //     await api.post("/device-token", {
  //       token: fcmToken,
  //     });

  //     console.log("✅ Device token registered successfully");

  //   } catch (error: any) {

  //     console.log(
  //       "❌ FCM Register Error:",
  //       error?.response?.data || error.message
  //     );

  //   }
  // }

   async registerToken() {

  const token = await getAccessToken();

  if (!token) {
    console.log("No auth token found, skipping FCM register");
    return;
  }

  const fcmToken = await messaging().getToken();

  console.log("Registering FCM token to backend");

  await api.post("/device-token", {
    token: fcmToken
  });

  console.log("FCM token registered successfully");
}
  // 🔹 Listen foreground notifications
  listenForeground(callback: any) {

    return messaging().onMessage(async remoteMessage => {

      console.log("📩 Foreground Notification:", remoteMessage);

      if (callback) {
        callback(remoteMessage);
      }

    });

  }

  // // 🔹 Background notification handler
  // listenBackground() {

  //   messaging().setBackgroundMessageHandler(async remoteMessage => {
     
  //     console.log("📩 Background Notification:", remoteMessage);

  //   });

  // }

 async handleNotificationOpen(navigation: any) {

  messaging().onNotificationOpenedApp(remoteMessage => {

    const screen = remoteMessage?.data?.screen;
    

    if (screen) {
      navigation.navigate(screen);
    }

  });

  const initialNotification =
    await messaging().getInitialNotification();

  if (initialNotification) {

    const screen = initialNotification?.data?.screen;

    if (screen) {
      navigation.navigate(screen);
    }

  }
}

}

export default new FCMService();