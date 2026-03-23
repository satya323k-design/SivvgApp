import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useTheme } from "../../context/ThemeContext";
import i18n from "../../i18n";
import { LanguageContext } from "../../context/LanguageContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function CustomDrawer(props: any) {
  const { navigation } = props;
  const { isDark } = useTheme(); // ✅ THEME (UNCHANGED)
  const { reloadKey } = useContext(LanguageContext); // ✅ LANGUAGE REFRESH

   const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
  loadUserId();
}, []);

const loadUserId = async () => {
  try {
    const id = await AsyncStorage.getItem("USER_ID");
    setUserId(id);
  } catch (error) {
    console.log("Drawer User ID Error", error);
  }
};
  const DrawerItem = ({
    icon,
    label,
    onPress,
  }: {
    icon: string;
    label: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.itemLeft}>
        <Ionicons
          name={icon}
          size={26}
          color={isDark ? "rgba(255,255,255,0.85)" : "#1E2A78"}
        />
        <Text style={[styles.itemText, isDark && styles.textDark]}>
          {label}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={24}
        color={isDark ? "rgba(255,255,255,0.6)" : "#1E2A78"}
      />
    </TouchableOpacity>
  );

  return (
    <View key={reloadKey} style={{ flex: 1 }}>
      {/* 🔴 GRADIENT HEADER */}
      <LinearGradient
        colors={["#FF2E4C", "#1E2A78"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientOverlay}
        pointerEvents="none"
      >
        <View style={styles.profileContainer}>
          <View style={[styles.avatar, isDark && styles.avatarDark]}>
            <Ionicons
              name="person"
              size={48}
              color={isDark ? "rgba(255,255,255,0.85)" : "#1E2A78"}
            />
          </View>

          {/* ✅ LANGUAGE APPLIED */}
          <Text style={styles.username}>
             {userId || i18n.t("drawer_username")}
          </Text>
        </View>
      </LinearGradient>

      {/* ⚪ MENU CARD */}
      <View style={[styles.menucard, isDark && styles.menuCardDark]}>
        <DrawerContentScrollView
          {...props}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        >
          <View style={styles.menu}>
            <DrawerItem
              icon="person"
              label={i18n.t("drawer_my_profile")}
              onPress={() => navigation.navigate("Profile")}
            />

            <DrawerItem
              icon="settings"
              label={i18n.t("drawer_app_preferences")}
              onPress={() => navigation.navigate("AppPreference")}
            />

            <DrawerItem
              icon="information-circle"
              label={i18n.t("drawer_about")}
              onPress={() => navigation.navigate("About")}
            />

            <DrawerItem
              icon="call"
              label={i18n.t("drawer_contact_us")}
              onPress={() => navigation.navigate("ContactUs")}
            />

            <DrawerItem
              icon="log-out"
              label={i18n.t("drawer_logout")}
              onPress={() => navigation.navigate("Logout")}
            />

            {/* 🔽 FOOTER */}
            <View style={styles.footer}>
              <View style={styles.links}>
                <Text style={[styles.link, isDark && styles.textMutedDark]}>
                  {i18n.t("privacy_policy")}
                </Text>
                <Text style={[styles.link, isDark && styles.textMutedDark]}>
                  {i18n.t("terms_conditions")}
                </Text>
              </View>
            </View>

            <Text style={[styles.version, isDark && styles.textMutedDark]}>
              {i18n.t("android_version")}
            </Text>
          </View>
        </DrawerContentScrollView>
      </View>
    </View>
  );
}

/* ---------------- STYLES (UNCHANGED) ---------------- */

const styles = StyleSheet.create({
  gradientOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "25%",
    zIndex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  profileContainer: {
    alignItems: "center",
  },

  menucard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    marginTop: "60%",
    elevation: 12,
    
  },

  menuCardDark: {
    backgroundColor: "#1a1a1a",
  },

  avatar: {
    width: 84,
    height: 84,
    borderRadius: 52,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    elevation: 6,
    marginTop:34
  },

  avatarDark: {
    backgroundColor: "#1a1a1a",
  },

  username: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 4,
  },

  menu: {
    paddingTop: 20,
    paddingHorizontal: 16,
    

  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 6,
    bottom:10
    
  },

  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    
  },

  itemText: {
    marginLeft: 20,
    fontSize: 19,
    fontWeight: "600",
    color: "#1E2A78",
    
  },
 

  footer: {
    marginTop: 30,
    paddingHorizontal: 16,
  },

  links: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  link: {
    fontSize: 14,
    color: "#0095ff",
    textDecorationLine:"underline",
    top:18

  },

  version: {
    marginTop: "70%",
    textAlign: "center",
    alignSelf: "center",
    fontSize: 12,
    color: "#000",
  },

  /* 🌙 DARK TEXT HELPERS */
  textDark: {
    color: "rgba(255,255,255,0.85)",
  },

  textMutedDark: {
    color: "rgba(255,255,255,0.55)",
  },
});
