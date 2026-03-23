import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import TipsCard from "../components/TipsCard";
import PastPerformanceService from "../../service/PastPerformanceService";

import { useTheme } from "../../context/ThemeContext";
import i18n from "../../i18n";

type DurationType = "1D" | "1W" | "1M";
interface Props {
  duration: DurationType;
  fromDate: Date | null;
  toDate: Date | null;
}

export default function Options({ duration,fromDate,toDate, }:Props) {
  const { isDark } = useTheme(); // 🌙 theme (unchanged)

  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, [duration, fromDate, toDate]);

  const loadData = async () => {
    try {
      let res;

      if (fromDate && toDate) {
        res = await PastPerformanceService.getTipsByDate(
          "OPTIONS",
          fromDate.toISOString().split("T")[0],
          toDate.toISOString().split("T")[0]
        );
      } else {
        res = await PastPerformanceService.getTips("OPTIONS", duration);
      }

      setData(res);
    } catch (e) {
      console.log("❌ OPTIONS FETCH ERROR:", e);
    }
  };


  return (
    <View>
      {/* ✅ THEME + LANGUAGE AWARE TITLE */}
      <Text
        style={[
          styles.title,
          { color: isDark ? "#FFFFFF" : "#1e27a8" },
        ]}
      >
        {i18n.t("options")} ({duration})
      </Text>

      {data.map((item, index) => (
        <TipsCard       
          key={index}
        symbol={item.stockCode}
        stockPrice={item.stockPrice}
        isBuy={item.stockType === "BUY"}
        isOptions={true}
        atm={item.atm}
        otm={item.otm}
        targetPrice={item.targetPrice}
        targetReached={item.targetReached}
      />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
   title: {
    marginLeft:10,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    
  },
});
