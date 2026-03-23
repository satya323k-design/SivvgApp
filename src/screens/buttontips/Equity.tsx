import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import TipsCard from "../components/TipsCard";
import { useTheme } from "../../context/ThemeContext";
import i18n from "../../i18n"; // ✅ language import
import PastPerformanceService from "../../service/PastPerformanceService";

type DurationType = "1D" | "1W" | "1M";
interface Props {
  duration: DurationType;
  fromDate: Date | null;
  toDate: Date | null;
}

export default function Equity({ duration,fromDate,toDate, }:Props){

  const { isDark } = useTheme(); // ✅ theme untouched

  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, [duration, fromDate, toDate]);

  const loadData = async () => {
    try {
      let res;

      if (fromDate && toDate) {
        res = await PastPerformanceService.getTipsByDate(
          "EQUITY",
          fromDate.toISOString().split("T")[0],
          toDate.toISOString().split("T")[0]
        );
      } else {
        res = await PastPerformanceService.getTips("EQUITY", duration);
      }

      setData(res);
    } catch (e) {
      console.log("❌ EQUITY FETCH ERROR:", e);
    }
  }
  return (
    <View>
      {/* ✅ THEME + LANGUAGE AWARE TITLE */}
      <Text
        style={[
          styles.title,
          { color: isDark ? "#FFFFFF" : "#1e27a8" },
        ]}
      >
        {i18n.t("equity")} ({duration})
      </Text>

      {data.map((item, index) => (
          <TipsCard
          key={index}
        symbol={item.stockCode}
        stockPrice={item.stockPrice}
        isBuy={item.stockType === "BUY"}
        t1={item.t1}
        t2={item.t2}
        t3={item.t3}
        t1Reached={item.t1Reached}
        t2Reached={item.t2Reached}
        t3Reached={item.t3Reached}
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
