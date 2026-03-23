import React, { useContext, useEffect, useState } from "react";
import { View, Text,  TouchableOpacity, Platform, Alert } from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { CommonActions } from "@react-navigation/native";
import i18n from "../i18n";
import { LanguageContext } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { androidStyles } from "./Logout.android.styles";
import { iosStyles } from "./Logout.ios.styles";
import AuthService from "../service/AuthService";
import AsyncStorage from "@react-native-async-storage/async-storage";

const styles = Platform.OS === "ios" ? iosStyles : androidStyles;

export default function LogoutScreen({ navigation }: any) {
  const { reloadKey } = useContext(LanguageContext); // ✅ refresh texts
  const { theme } = useTheme();
  const isDark = theme === "dark";

   const [loading, setLoading] = useState(false);

  // ✅ DEBUG STORAGE (optional)
  useEffect(() => {
    const checkStorage = async () => {
      const token = await AsyncStorage.getItem("AUTH_TOKEN");
      const userId = await AsyncStorage.getItem("USER_ID");

      console.log("📦 CURRENT TOKEN:", token);
      console.log("📦 CURRENT USER_ID:", userId);
    };

    checkStorage();
  }, []);

  // ✅ LOGOUT METHOD
  const handleLogout = async () => {
    try {
      setLoading(true);

      await AuthService.logout();

      // 🔥 Reset to Login
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Login" }],
        })
      );

    } catch (error) {
      Alert.alert("Error", "Logout failed. Try again.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <View
      key={reloadKey}
      style={[
        styles.container,
        { backgroundColor: isDark ? "#1a1a1a" : "#ffffff" },
      ]}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: isDark ? "#1a1a1a" : "transparent",
            borderRadius: isDark ? 16 : 0,
          },
        ]}
      >
        <MaterialIcons
          name="logout"
          size={60}
          color={isDark ? "#E5E7EB" : "#1E2A78"}
        />

        <Text
          style={[
            styles.title,
            { color: isDark ? "#E5E7EB" : "#1E2A78" },
          ]}
        >
          {i18n.t("logout")}
        </Text>

        <Text
          style={[
            styles.user,
            { color: isDark ? "#e5e7eb" : "#1E2A78" },
          ]}
        >
          {i18n.t("hi")} John
        </Text>

        <Text
          style={[
            styles.msg,
            { color: isDark ? "#e5e7eb" : "#1E2A78" },
          ]}
        >
          {i18n.t("logout_confirm")}
        </Text>

        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.yes,
              { backgroundColor: isDark ? "#E5E7EB" : "#1E2A78" },
            ]}
             onPress={handleLogout}
            disabled={loading}
          >
            <Text
              style={[
                styles.yesText,
                { color: isDark ? "#020617" : "#ffffff" },
              ]}
            >
              {i18n.t("yes")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.no,
              { borderColor: isDark ? "#E5E7EB" : "#1E2A78" },
            ]}
            onPress={() => navigation.goBack()}
          >
            <Text
              style={[
                styles.noText,
                { color: isDark ? "#E5E7EB" : "#1E2A78" },
              ]}
            >
              {i18n.t("no")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

