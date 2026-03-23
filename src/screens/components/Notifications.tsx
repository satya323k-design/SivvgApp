import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from "react-native";

import LinearGradient from "react-native-linear-gradient";
import Icon from "react-native-vector-icons/Ionicons";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";
import NotificationService from "../../service/NotificationService";
import FCMService from "../../service/fcmService";
import { LanguageContext } from "../../context/LanguageContext";
import i18n from "../../i18n";

/* platform styles */
const styles =
  Platform.OS === "ios"
    ? require("./Notification.styles.ios").default
    : require("./Notification.styles.android").default;

const HEADER_HEIGHT = 200;

export default function NotificationScreen({ navigation }: any) {
  const { colors, isDark } = useTheme();
  const { reloadKey } = useContext(LanguageContext);
  const insets = useSafeAreaInsets();


  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await NotificationService.getAllNotifications();
      setNotifications(data);
    } catch (e) {
      console.log("Notification Error", e);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {

  // 1️⃣ Initial load
  loadNotifications();

  // 2️⃣ Refresh when push comes (foreground)
  const unsubscribe = FCMService.listenForeground(() => {
    loadNotifications();
  });

  return () => {
    unsubscribe(); // cleanup
  };

}, []);


  /* 🔹 Time Formatter */
  const formatTime = (date: string) => {
    if (!date) return "";
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);

    if (mins < 1) return i18n.t("notification_just_now");
    if (mins < 60) return `${mins} ${i18n.t("mins_ago")}`;
    if (mins < 1440)
      return `${Math.floor(mins / 60)} ${i18n.t("hr_ago")}`;
    return `${Math.floor(mins / 1440)} ${i18n.t("day_ago")}`;
  };

  const renderItem = ({ item }: any) => (
    <View
      style={[
        styles.card,
        {
          borderColor: colors.border,
          shadowOpacity: isDark ? 0.4 : 0.15,
        },
      ]}
    >
      <View style={styles.cardContent}>
        <Text style={[styles.symbol, { color: colors.textPrimary }]}>
           {item.stockCode} -{" "}
        </Text>
        <Text style={[styles.message, { color: colors.textPrimary }]}>
          {item.message}
        </Text>
      </View>

      <Text style={[styles.time, { color: colors.textSecondary }]}>
        {/* {i18n.t(item.time)} */}
       {formatTime(item.createdAt)}
      </Text>
    </View>
  );

  return (
    <View
      key={reloadKey}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* HEADER */}
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={[styles.header, 
          { height: HEADER_HEIGHT + insets.top}]}
      >
        <View
          style={{
            paddingTop: insets.top,
            flex: 1,
          }}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backIconWrapper}
            >
              <Icon name="chevron-back" size={26} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>
              {i18n.t("notifications")}
            </Text>

            <View style={{ width: 26 }} />
          </View>
        </View>
      </LinearGradient>

      {/* BODY */}
      <View
        style={[
          styles.body,

          {
            backgroundColor: colors.background,
            //marginTop: HEADER_HEIGHT + insets.top,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="large" color={colors.textPrimary} />
        ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 10 }}
           ListEmptyComponent={
              <Text style={{ textAlign: "center", marginTop: 40 }}>
                {i18n.t("no_notifications")}
              </Text>
            }
        />
        )}
      </View>
    </View>
  );
}
