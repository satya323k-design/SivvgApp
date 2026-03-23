import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  Linking,
  ScrollView,
  ActivityIndicator,
  FlatList,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";

import SimpleBarChart from "./SimpleChart";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../../context/ThemeContext";
import CommonHeader from "../components/CommonHeader";
import MetricCard from "../components/MetricCard";
import i18n from "../../i18n";
import { LanguageContext } from "../../context/LanguageContext";
import PortfolioService from "../../service/PortfolioService";
import { DarkColors, LightColors } from "../../theme/colors";

const screenWidth = Dimensions.get("window").width;

const monthOrder = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];


type PortfolioProps = {
  previewMode?: boolean;
  openSignupPopup?: () => void;
  hideHeader?: boolean;
};

const PREVIEW_LIMIT = 3;

export default function PortfolioScreen({ previewMode = false, openSignupPopup, hideHeader = false }: PortfolioProps) {

  const navigation = useNavigation();
  const { isDark } = useTheme();

  const [previewCount, setPreviewCount] = useState(0);

  const { reloadKey } = useContext(LanguageContext);
  const colors = isDark ? DarkColors : LightColors;

  const [view, setView] = useState("Monthly");
  const [selectedMember, setSelectedMember] = useState("");

  const [showMemberDropdown, setShowMemberDropdown] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState("");
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);

  const [members, setMembers] = useState<string[]>([]);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);

  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [dailyData, setDailyData] = useState<any[]>([]);

  const [chartData, setChartData] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);


  // ================= FETCH DATA =================
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const monthlyRes = previewMode
        ? await PortfolioService.getPreviewMonthlyData()
        : await PortfolioService.getMonthlyData();

      const dailyRes = previewMode
        ? await PortfolioService.getPreviewDailyData()
        : await PortfolioService.getDailyData();

      const monthlyArray = Array.isArray(monthlyRes) ? monthlyRes : [];
      const dailyArray = Array.isArray(dailyRes) ? dailyRes : [];

      setMonthlyData(monthlyArray);
      setDailyData(dailyArray);

      const uniqueUsers = Array.from(
        new Set(
          monthlyArray.map((item) => item?.username).filter(Boolean)
        )
      );

      setMembers(uniqueUsers);

      if (uniqueUsers.length > 0) {
        setSelectedMember(uniqueUsers[0]);
      }

    } catch (error) {
      Alert.alert("Error", "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // ================= SET MONTHS =================
  useEffect(() => {
    if (!selectedMember) return;

    const userMonthly = monthlyData.filter(
      (item) => item?.username === selectedMember
    );

    userMonthly.sort(
      (a, b) =>
        monthOrder.indexOf(a?.month) -
        monthOrder.indexOf(b?.month)
    );

    const months = userMonthly.map((item) => item?.month);
    setAvailableMonths(months);

    if (months.length > 0 && !selectedMonth) {
      setSelectedMonth(months[0]);
    }

  }, [selectedMember, monthlyData]);

  /* ================= WEEKLY VIEW ================= */
  useEffect(() => {
    if (view === "Monthly") {
      const monthly = calculateMonthlyData();
      setChartData(monthly);
    }
  }, [view, selectedMember, monthlyData, dailyData]);
  const calculateMonthlyData = () => {
    if (!selectedMember) return [];

    const userMonths = monthlyData
      .filter(item =>
        item.username?.trim().toLowerCase() === selectedMember.trim().toLowerCase()
      )
      .sort(
        (a, b) =>
          monthOrder.indexOf(a.month) -
          monthOrder.indexOf(b.month)
      );

    const monthTotals = userMonths.map(monthItem => {

      const monthDaily = dailyData.filter(d =>
        d.username?.trim().toLowerCase() === selectedMember.trim().toLowerCase() &&
        d.month?.trim().toLowerCase() === monthItem.month.trim().toLowerCase()
      );

      const total = monthDaily.reduce(
        (sum, d) => sum + Number(d.pnlPercentage || 0),
        0
      );

      return Number(total.toFixed(2));
    });

    return monthTotals;
  };

  useEffect(() => {
    if (view === "Weekly") {
      const weekly = calculateWeeklyData();
      setChartData(weekly);
    }
  }, [view, selectedMember, selectedMonth, dailyData]);

  const calculateWeeklyData = () => {
    if (!selectedMember || !selectedMonth) return [];

    const filtered = dailyData
      .filter(item =>
        item.username?.trim().toLowerCase() === selectedMember.trim().toLowerCase() &&
        item.month?.trim().toLowerCase() === selectedMonth.trim().toLowerCase()
      )
      .sort(
        (a, b) =>
          new Date(a.tradeDate.split("-").reverse().join("-")).getTime() -
          new Date(b.tradeDate.split("-").reverse().join("-")).getTime()
      );

    const weeks = [];

    for (let i = 0; i < filtered.length; i += 6) {
      const weekData = filtered.slice(i, i + 6);

      const weekTotal = weekData.reduce(
        (sum, item) => sum + Number(item.pnlPercentage || 0),
        0
      );

      weeks.push(Number(weekTotal.toFixed(2)));
    }

    return weeks;
  };
  const handleSummaryDownload = () => {
    Alert.alert(
      i18n.t("download_summary_title"),
      i18n.t("choose_file_format"),
      [
        {
          text: "PDF",
          onPress: () =>
            PortfolioService.downloadSummaryFile(
              selectedMember,
              view === "Weekly" ? "WEEKLY" : "MONTHLY",
              "pdf",
              selectedMonth
            ),
        },
        {
          text: "Excel",
          onPress: () =>
            PortfolioService.downloadSummaryFile(
              selectedMember,
              view === "Weekly" ? "WEEKLY" : "MONTHLY",
              "excel",
              selectedMonth
            ),
        },
        {
          text: "Word",
          onPress: () =>
            PortfolioService.downloadSummaryFile(
              selectedMember,
              view === "Weekly" ? "WEEKLY" : "MONTHLY",
              "word",
              selectedMonth
            ),
        },
        { text: i18n.t("cancel"), style: "cancel" },
      ]
    );
  };

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      style={styles.gradient}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
    >
      <View key={reloadKey} style={styles.container}>
        {!hideHeader && (
          <CommonHeader title={i18n.t("portfolio")} navigation={navigation} />
        )}
        <View
          style={[
            styles.card,
            { backgroundColor: isDark ? "#1a1a1a" : "#fff" },
          ]}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
            scrollEnabled={!showMemberDropdown}
          
          >

            <View style={styles.row}>
              <MetricCard title={i18n.t("return_rate")} value="+18.5%" valueColor="#0DBB51" />
              <MetricCard title={i18n.t("diversification_score")} value="9.2/10" valueColor="#0DBB51" />
            </View>

            {/* USER DROPDOWN */}
            <View style={styles.userSelectorWrapper}>
              <LinearGradient
                colors={["#FF2E4C", "#1E2A78"]}
                style={styles.userGradientBorder}
              >
                <TouchableOpacity
                  style={[
                    styles.userInner,
                    { backgroundColor: isDark ? "#121212" : "#F6DCE4" },
                  ]}
                  onPress={() => {
                    setShowMonthDropdown(false);
                    setShowMemberDropdown(!showMemberDropdown);
                  }}
                >
                  <Ionicons
                    name="person"
                    size={20}
                    color={isDark ? "#fff" : "#1E2A78"}
                  />
                  <Text
                    style={[
                      styles.userName,
                      { color: isDark ? "#fff" : "#1E2A78" },
                    ]}
                  >
                    {selectedMember || "Select User"}
                  </Text>
                  <Ionicons
                    name={showMemberDropdown ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={isDark ? "#fff" : "#1E2A78"}
                  />
                </TouchableOpacity>
              </LinearGradient>
              {showMemberDropdown && (
                <View
                  style={[
                    styles.memberDropdown,
                    { backgroundColor: isDark ? "#1a1a1a" : "#fff" }
                  ]}
                >
                  <ScrollView
                    nestedScrollEnabled
                    showsVerticalScrollIndicator
                    keyboardShouldPersistTaps="handled"
                    style={{ height: 200 }}
                  >
                    {members.map((name) => (
                      <TouchableOpacity
                        key={name}
                        style={styles.memberItem}
                        onPress={() => {

                          if (previewMode && previewCount >= PREVIEW_LIMIT) {
                            openSignupPopup?.();
                            setShowMemberDropdown(false);
                            return;
                          }

                          setSelectedMember(name);
                          setShowMemberDropdown(false);

                          if (previewMode) {
                            setPreviewCount(prev => prev + 1);
                          }

                        }}
                      >
                        <Text
                          style={[
                            styles.memberText,
                            { color: isDark ? "#fff" : "#1E2A78" }
                          ]}
                        >
                          {name}
                        </Text>
                      </TouchableOpacity>
                    ))}

                  </ScrollView>
                </View>
              )}

            </View>

            {/* TOGGLES */}
            <View style={styles.toggleRow}>
              <TouchableOpacity
                style={[styles.toggleBtn, view === "Weekly" && styles.activeToggle]}
                onPress={() => setView("Weekly")}
              >
                <Text style={[styles.toggleText, { color: view === "Weekly" ? "#fff" : "#1e2a78" }]}>
                  Weekly View
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.toggleBtn, view === "Monthly" && styles.activeToggle]}
                onPress={() => setView("Monthly")}
              >
                <Text style={[styles.toggleText, { color: view === "Monthly" ? "#fff" : "#1e2a78" }]}>
                  Monthly View
                </Text>
              </TouchableOpacity>

              {/* MONTH DROPDOWN */}
              <View style={styles.monthWrapper}>
                <TouchableOpacity
                  style={[styles.monthBox, { borderColor: isDark ? "#fff" : "#1E2A78" }]}
                  onPress={() => setShowMonthDropdown(!showMonthDropdown)}
                >
                  <Text style={[styles.monthText, { color: isDark ? "#fff" : "#1E2A78" }]}>
                    {selectedMonth || "Select"}
                  </Text>
                  <Ionicons
                    name={showMonthDropdown ? "chevron-up" : "chevron-down"}
                    size={16}
                    color={isDark ? "#fff" : "#1E2A78"}
                  />
                </TouchableOpacity>

                {showMonthDropdown && (
                  <View
                    style={[
                      styles.monthDropdown,
                      { backgroundColor: isDark ? "#121212" : "#fff" },
                    ]}
                  >
                    <ScrollView nestedScrollEnabled>
                      {availableMonths.map((m) => (
                        <TouchableOpacity
                          key={m}
                          style={styles.monthItem}
                          onPress={() => {
                            setSelectedMonth(m);
                            setShowMonthDropdown(false);
                          }}
                        >
                          <Text
                            style={{
                              color: isDark ? "#fff" : "#1E2A78",
                              fontWeight: "500",
                            }}
                          >
                            {m}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
            </View>
            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>
                20Days Performance Overview
              </Text>

              {loading ? (
                <ActivityIndicator size="large" color="#fff" />
              ) : (
                <SimpleBarChart
                  data={chartData}
                  labels={
                    view === "Weekly"
                      ? ["W1", "W2", "W3", "W4"]
                      : availableMonths.map(m => m.substring(0, 3))
                  }
                  viewType={view}
                />
              )}
            </View>
            <TouchableOpacity style={styles.summaryBtn} onPress={handleSummaryDownload}>
              <Text style={styles.summaryText}>
                {i18n.t("summary_20days")}
              </Text>
              <Ionicons name="download-outline" size={18} color="#fff" />
            </TouchableOpacity>


            {/* BOTTOM CARDS */}
            <View style={styles.rowBottom}>
              <BottomCard
                title={i18n.t("capital_amount")}
                value="₹1,00,000"
              />
              <BottomCard
                title={i18n.t("total_pl")}
                value="₹65,000"
                valueColor="#1A8754"
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </LinearGradient>
  );
}

function BottomCard({ title, value, valueColor = "#000" }: any) {
  return (
    <LinearGradient colors={["#FF2E4C", "#1E2A78"]} style={styles.bottomCardBorder}>
      <LinearGradient colors={["#fcbdcb", "#bbc8ff"]} style={styles.bottomCardInner}>
        <Text style={styles.bottomTitle}>{title}</Text>
        <Text style={[styles.bottomValue, { color: valueColor }]}>{value}</Text>
      </LinearGradient>
    </LinearGradient>
  );
}

/* ---------------- STYLES (UNCHANGED ✅) ---------------- */

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 120 },
  gradient: { flex: 1 },

  container: {
    flex: 1,
  },
  card: {
    flex: 1,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: 10,
    padding: 15,
    paddingHorizontal: 10,
    overflow: "hidden", // IMPORTANT
  },

  row: { flexDirection: "row", justifyContent: "space-between" },

  // userSelectorWrapper: {
  //   alignItems: "center",
  //   marginTop: 34,
  //   zIndex: 20,
  //   marginBottom: 10
  // },
  userSelectorWrapper: {
    alignItems: "center",
    marginTop: 34,
    zIndex: 1000,
    elevation: 20,
    marginBottom: 10
  },
  userGradientBorder: {
    width: "75%",
    padding: 2.3,
    borderRadius: 18
  },

  userInner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 22,
    height: 40,
  },

  userName: {
    flex: 1,
    marginLeft: 16,
    fontWeight: "700",
    fontSize: 18,

  },

  // memberDropdown: {
  //   position: "absolute",
  //   top: 52,
  //   width: "60%",
  //   borderRadius: 8,
  //   elevation: 15,
  //   zIndex: 30,

  // },

  memberDropdown: {
    position: "absolute",
    top: 52,
    width: "75%",
    alignSelf: "center",
    borderRadius: 10,
    elevation: 30,
    zIndex: 9999,
    maxHeight: 200
  },
  memberItem: {
    width: "100%",
    padding: 12,
    borderBottomWidth: 0.2,
    borderBottomColor: "#828282"
  },

  memberText: {
    fontWeight: "500",
    alignSelf: "center",
  },

  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
  },

  toggleBtn: {
    width: "28%",
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: "#1e2a78",
    alignItems: "center",
    marginBottom: 10
  },

  activeToggle: {
    backgroundColor: "#1E2A78",
    borderColor: "#1E2A78"
  },

  toggleText: {
    fontSize: 14,
    fontWeight: "600",
  },

  monthWrapper: {
    width: "30%"
  },

  monthBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 2,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderColor: "#1e2a78",
    alignItems: "center",
    marginBottom: 10,
  },
  monthItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 0.5,
    alignItems: "center",
    borderBottomColor: "#ddd",
  },

  monthItemText: {
    fontSize: 14,
    color: "#1E2A78",
    fontWeight: "500",
  },


  monthText: { fontSize: 14, fontWeight: "600" },

  monthDropdown: { position: "absolute", top: 40, width: "100%", elevation: 15, zIndex: 30 },

  // chartContainer: {
  //   backgroundColor: "#0B2A45",
  //   paddingVertical: 20,
  //   paddingHorizontal: 10,
  //   marginTop: 20,
  // },

  chartContainer: {
    backgroundColor: "#0F2D4D",  // same clean blue
    paddingVertical: 20,
    paddingHorizontal: 15,
    marginTop: 20,
    alignItems: "center"
  },


  chartTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 12,
  },


  chartCard: {
    backgroundColor: "#021b2d",
    borderRadius: 0,
    padding: 15,
    marginTop: 20,
  },

  // chartTitle: { color: "#fff", textAlign: "center", fontWeight: "700", marginBottom: 10 },

  summaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 16,
    backgroundColor: "#1E2A78",
    paddingVertical: 10,
    paddingHorizontal: 26,
    borderRadius: 15,
  },

  summaryText: { color: "#fff", marginRight: 6, fontWeight: "600" },

  rowBottom: { flexDirection: "row", justifyContent: "space-between", marginTop: 14 },

  bottomCardBorder: { width: "48%", padding: 1.5, borderRadius: 12 },

  bottomCardInner: { borderRadius: 10, paddingVertical: 18, alignItems: "center" },

  bottomTitle: { fontWeight: "600", color: "#1E2A78" },

  bottomValue: { fontSize: 20, fontWeight: "800", marginTop: 6 },
});