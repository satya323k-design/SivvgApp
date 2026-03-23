import { View, Text, StyleSheet, ScrollView } from "react-native";
import TipsCard from "../components/TipsCard";
import { useEffect, useState } from "react";
import TipsService from "../../service/TipsService";

export default function HomeOptions() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOptionsTips();
  }, []);

  const loadOptionsTips = async () => {
    try {
      const res = await TipsService.getTips("OPTIONS");
      console.log("✅ OPTIONS TIPS:", res);
      // only store the data array returned by the service
      setData(res?.data ?? []);
    } catch (error) {
      console.log("❌ OPTIONS FETCH FAILED");
    } finally {
      setLoading(false);
    }
  };
  return (
    <View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 🔹 No Tips UI */}
        {data.length === 0 ? (
          <View style={styles.noTipsBox}>
            <Text style={styles.noTipsTitle}>No OPTIONS Tips Available Today</Text>
            <Text style={styles.noTipsSub}>
              Our analysts are preparing the best opportunities.
              Please check again later.
            </Text>
          </View>
        ) : (

          data.map((item, index) => (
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
          ))

        )}

      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 120,
  },
  noTipsBox: {
    marginTop: 80,
    alignItems: "center",
    paddingHorizontal: 30,
  },

  noTipsTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1E2A78",
    marginBottom: 8,
  },

  noTipsSub: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
    lineHeight: 20,
  },

})