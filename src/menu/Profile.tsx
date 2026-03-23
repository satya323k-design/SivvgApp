import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  SafeAreaView,
  Platform,
} from "react-native";

import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";

import i18n from "../i18n";
import { LanguageContext } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import ProfileService from "../service/ProfileService";
import AsyncStorage from "@react-native-async-storage/async-storage";

/* ✅ Platform styles loader */
const styles =
  Platform.OS === "ios"
    ? require("./Profile.styles.ios").default
    : require("./Profile.styles.android").default;

export default function Profile({ navigation }: any) {
  const { reloadKey } = useContext(LanguageContext);
  const [showPassword, setShowPassword] = useState(false);
   const [profile, setProfile] = useState<any>(null);

  const { theme } = useTheme();
  const isDark = theme === "dark";

 useEffect(() => {
  loadProfile();
}, []);

const loadProfile = async () => {
  try {
    const userId = await AsyncStorage.getItem("USER_ID");

    if (!userId) return;

    const data = await ProfileService.getProfile(userId);
    setProfile(data);
  } catch (err) {
    console.log("Profile Load Error", err);
  }
}
  return (
    <View key={reloadKey} style={{ flex: 1 }}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} />

      {/* Gradient background */}
      <LinearGradient
        colors={["#FF2E4C", "#1E2A78"]}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={{ flex: 1 }}>
          {/* Header */}
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backIconWrapper}
            >
              <Ionicons name="chevron-back" size={26} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>
              {i18n.t("my_profile")}
            </Text>

            <TouchableOpacity style={styles.editIconWrapper}>
              {/* <Ionicons name="pencil" size={22} color="#fff" /> */}
            </TouchableOpacity>
          </View>

          {/* Avatar */}
          <View style={styles.avatarSection}>
            <Ionicons name="person-circle" size={120} color="#fff" />
          </View>

          {/* Card */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View
              style={[
                styles.card,
                isDark && { backgroundColor: "rgba(0,0,0,0.4)" },
              ]}
            >
              {/* USER ID */}
              <View style={[styles.inputBox, isDark && { backgroundColor: "rgba(0,0,0,0.55)" }]}>
                <Ionicons name="person" size={22} color={isDark ? "#E4E8EC" : "#1E2A78"}/>
                <TextInput
                   style={[styles.input, isDark && { color: "#FFFFFF" }]}
              placeholder={i18n.t("user_id")}
              placeholderTextColor={isDark ? "#94A3B8" : "#777"}
                  value={profile?.userId || ""}
                />
              </View>

              {/* PASSWORD */}
              <View  style={[styles.inputBox, isDark && { backgroundColor: "rgba(0,0,0,0.55)" }]}>
                <Ionicons name="lock-closed" size={22} color={isDark ? "#E4E8EC" : "#1E2A78"}/>
                <TextInput
                style={[styles.input, isDark && { color: "#FFFFFF" }]}
              placeholder={i18n.t("password")}
              placeholderTextColor={isDark ? "#94A3B8" : "#777"}
              secureTextEntry={!showPassword}
              defaultValue="********"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? "eye" : "eye-off"}
                    size={22}
                     color={isDark ? "#E4E8EC" : "#1E2A78"}
                  />
                </TouchableOpacity>
              </View>

              {/* EMAIL */}
              <View  style={[styles.inputBox, isDark && { backgroundColor: "rgba(0,0,0,0.55)" }]}>
                <Ionicons name="mail" size={22}  
                 color={isDark ? "#E4E8EC" : "#1E2A78"} />
                <TextInput
                  style={[styles.input, isDark && { color: "#FFFFFF" }]}
              placeholder={i18n.t("email")}
              placeholderTextColor={isDark ? "#94A3B8" : "#777"}
              value={profile?.email || ""}
              keyboardType="email-address"
                />
              </View>

              {/* PHONE */}
              <View style={[styles.inputBox, isDark && { backgroundColor: "rgba(0,0,0,0.55)" }]} >
                <Ionicons name="call" size={22}    
                color={isDark ? "#E4E8EC" : "#1E2A78"} />
                <TextInput
                  style={[styles.input, isDark && { color: "#FFFFFF" }]}
              placeholder={i18n.t("phone_number")}
              placeholderTextColor={isDark ? "#94A3B8" : "#777"}
             value={profile?.phoneNumber || ""}
              keyboardType="phone-pad"
                />
              </View>

              {/* Buttons
              <View style={styles.btnRow}>
                <TouchableOpacity style={[styles.btn, isDark && { backgroundColor: "rgba(0,0,0,0.60)" }]}>
                  <Text style={[styles.btnText, isDark && { color: "#FFFFFF" }]}>
                    {i18n.t("update")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.btn, isDark && { backgroundColor: "rgba(0,0,0,0.60)" }]}>
                  <Text style={[styles.btnText, isDark && { color: "#FFFFFF" }]}>
                    {i18n.t("delete")}
                  </Text>
                </TouchableOpacity>
              </View> */}
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}
