import React, { useEffect, useContext, useRef } from "react";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
// import { loadLanguage } from "./src/i18n";
import { FontProvider } from "./src/context/FontContext";
import { ThemeProvider, ThemeContext } from "./src/context/ThemeContext"; // ✅ import ThemeContext
import DrawerNavigator from "./src/navigation/DrawerNavigator";
import {
  LanguageProvider,
  LanguageContext,
} from "./src/context/LanguageContext";

import SplashScreen from "./src/screens/SplashScreen";
import LanguageScreen from "./src/screens/LanguageScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RegistrationScreen from "./src/screens/RegistrationScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPassword";
import OtpScreen from "./src/screens/OtpScreen";
import ChangePasswordScreen from "./src/screens/ChangePassword";
import SuccessScreen from "./src/screens/Success";
import WelcomeOfferScreen from "./src/screens/Welcome";

import Profile from "./src/menu/Profile";
import AppPreference from "./src/menu/AppPreference";
import ChangeLanguage from "./src/menu/ChangeLanguage";
import Themes from "./src/menu/Themes";
import Fonts from "./src/menu/Fonts";
import About from "./src/menu/About";
import Logout from "./src/menu/Logout";
import FCMService from "./src/service/fcmService";
import PortfolioPreview from "./src/screens/PortfolioPreview";
import ImportantNoticeScreen from "./src/screens/ImportantNoticeScreen";

const Stack = createNativeStackNavigator();

// ✅ Inner component to use theme context
function AppNavigator() {
  const { isDark } = useContext(ThemeContext); // ✅ get current theme from context
  const { reloadKey } = useContext(LanguageContext);


  const navigationRef = useRef<any>(null);

  useEffect(() => {

    const setupFCM = async () => {

      await FCMService.requestPermission();

      await FCMService.registerToken();

      // 🔥 Foreground notification listener
      const unsubscribe = FCMService.listenForeground((message: any) => {
        console.log("🔥 Foreground push:", message);
      });

      // 🔥 Notification click navigation
      if (navigationRef.current) {
        FCMService.handleNotificationOpen(navigationRef.current);
      }

      return unsubscribe;

    };

    setupFCM();

  }, []);

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={isDark ? DarkTheme : DefaultTheme}
      key={reloadKey}
    >
      <Stack.Navigator
        initialRouteName="SplashScreen"
        screenOptions={{ headerShown: false }}>
        <Stack.Screen name="SplashScreen" component={SplashScreen} />
        <Stack.Screen name="LanguageScreen" component={LanguageScreen} />
        <Stack.Screen name="Welcome" component={WelcomeOfferScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegistrationScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="OtpVerification" component={OtpScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="Success" component={SuccessScreen} />
        <Stack.Screen name="Profile" component={Profile} />
        <Stack.Screen name="AppPreference" component={AppPreference} />
        <Stack.Screen name="ChangeLanguage" component={ChangeLanguage} />
        <Stack.Screen name="Themes" component={Themes} />
        <Stack.Screen name="Fonts" component={Fonts} />
        <Stack.Screen name="About" component={About} />
        <Stack.Screen name="Logout" component={Logout} />
        <Stack.Screen name="Tabs" component={DrawerNavigator} />
        <Stack.Screen name="PortfolioPreview" component={PortfolioPreview}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="ImportantNotice" component={ImportantNoticeScreen}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
 
  return (
   
      <ThemeProvider>
      <FontProvider>
        <SafeAreaProvider>
          <LanguageProvider>
            <AppNavigator />
          </LanguageProvider>
        </SafeAreaProvider>
      </FontProvider>
    </ThemeProvider>
  );
}
