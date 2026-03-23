import { View, StyleSheet, ScrollView, ActivityIndicator, Text } from "react-native";
import TipsCard from "../components/TipsCard";
import TipsService from "../../service/TipsService";
import { useEffect, useState } from "react";

export default function HomeFutures() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    loadFuturesTips();
  }, []);

  const loadFuturesTips = async () => {
    try {
      const res = await TipsService.getTips("FUTURES");
      console.log("✅ FUTURES TIPS:", res);
      // only store the data array returned by the service
      setData(res?.data ?? []);
    } catch (error) {
      console.log("❌ FUTURES FETCH FAILED");
    } finally {
      setLoading(false);
    }
  };
   if (loading) {
      return <ActivityIndicator size="large" color="#1E2A78" />;
    }
  return (
    <View>
    <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
    
            {/* 🔹 No Tips UI */}
            {data.length === 0 ? (
              <View style={styles.noTipsBox}>
                <Text style={styles.noTipsTitle}>No FUTURES Tips Available Today</Text>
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
                  t1={item.t1}
                  t2={item.t2}
                  t3={item.t3}
                  t1Reached={item.t1Reached}
                  t2Reached={item.t2Reached}
                  t3Reached={item.t3Reached}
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