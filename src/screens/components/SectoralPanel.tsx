import React, { useState, useContext, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Text,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import LinearGradient from "react-native-linear-gradient";

import { useTheme } from "../../context/ThemeContext";

import i18n from "../../i18n";
import { LanguageContext } from "../../context/LanguageContext";

import { androidStyles } from "./SectoralPanel.android.styles";
import { iosStyles } from "./SectoralPanel.ios.styles";
import SectoralService from "../../service/SectoralService";

const styles = Platform.OS === "ios" ? iosStyles : androidStyles;

export default function SectoralPanel() {

  const { isDark } = useTheme();
  const { reloadKey } = useContext(LanguageContext);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [sectors, setSectors] = useState<any[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  /* 🔹 Translation Keys */
  const sectorHeadingMap: any = {
    bank: "nifty_bank",
    pharma: "nifty_pharma",
    it: "nifty_it",
    money: "nifty_financial",
    metal: "nifty_metal",
    auto: "nifty_auto",
    fmcg: "nifty_fmcg",
  };

  const icons = [
    { key: "bank", img: require("../../../assets/images/bank.png") },
    { key: "pharma", img: require("../../../assets/images/pharma.png") },
    { key: "it", img: require("../../../assets/images/it.png") },
    { key: "money", img: require("../../../assets/images/moneybag.png") },
    { key: "metal", img: require("../../../assets/images/metal.png") },
    { key: "auto", img: require("../../../assets/images/auto.png") },
    { key: "fmcg", img: require("../../../assets/images/fmcg.png") },
    { key: "default", img: require("../../../assets/images/fmcg.png") },
  ];

  const sectorImageMap: any = {
    BANK: require("../../../assets/images/bank.png"),
    PHARMA: require("../../../assets/images/pharma.png"),
    IT: require("../../../assets/images/it.png"),
    FINANCIAL: require("../../../assets/images/moneybag.png"),
    METAL: require("../../../assets/images/metal.png"),
    AUTO: require("../../../assets/images/auto.png"),
    FMCG: require("../../../assets/images/fmcg.png"),
    DEFAULT: require("../../../assets/images/fmcg.png"),
  };
  const sectorApiMap: any = {
    bank: "BANK",
    pharma: "PHARMA",
    it: "IT",
    money: "FINANCIAL",
    metal: "METAL",
    auto: "AUTO",
    fmcg: "FMCG",
  };

  const activeKey = icons[selectedIndex].key;

  /* 🔹 API CALL */
  useEffect(() => {
    loadSectorStocks();
  }, [selectedIndex]);

  const loadSectorStocks = async () => {
    try {
      setLoading(true);
      const sectorType = sectorApiMap[activeKey];
      const data = await SectoralService.getTodaySectorCompanies(sectorType);
      setStocks(data);
    } catch (error) {
      console.log("Sector fetch error", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View key={reloadKey} style={styles.row}>
        {/* LEFT BAR */}
        <View style={styles.leftBar}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ alignItems: "center", paddingVertical: 20 }}
          >
            {icons.map((item, index) => {
              const isActive = selectedIndex === index;

              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => setSelectedIndex(index)}
                  style={[
                    styles.circleBase,
                    isActive
                      ? isDark
                        ? styles.activeCircleDark
                        : styles.activeCircle
                      : isDark
                        ? styles.inactiveCircleDark
                        : styles.inactiveCircle,
                  ]}
                >

                  <Image source={item.img} style={styles.icon} />

                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* RIGHT PANEL */}
        <View style={styles.rightSection}>
          <LinearGradient
            colors={["rgba(255,46,76,0.30)", "rgba(30,42,120,0.30)"]}
            style={styles.rightCard}
          >
            <Text style={[styles.heading, isDark && { color: "#fff" }]}>
              {i18n.t(sectorHeadingMap[activeKey])}
            </Text>

          <ScrollView showsVerticalScrollIndicator={false}>
  {!loading &&
    stocks.map((item: any, index: number) => {
      
      const sector = item.sectorType?.toUpperCase() || "DEFAULT";

      return (
        <View
          key={index}
          style={[
            styles.bankWhiteCard,
            isDark && {
              backgroundColor: "#121212",
              borderColor: "rgba(255,255,255,0.15)",
            },
          ]}
        >
          <Image
            source={sectorImageMap[sector] || sectorImageMap.DEFAULT}
            style={styles.bankLogo}
          />

          <Text style={[styles.bankText, isDark && { color: "#E5E7EB" }]}>
            {item.stockCode || "N/A"}
          </Text>
        </View>
      );
    })}

  {!loading && stocks.length === 0 && (
    <Text style={styles.emptyText}>
      {i18n.t("no_tips_today")}
    </Text>
  )}
</ScrollView>
          </LinearGradient>

          <View style={styles.noteFullWidth}>
            <Text style={styles.noteLabel}>{i18n.t("note_label")} </Text>
            <Text style={styles.noteText}>{i18n.t("note_text")}</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
