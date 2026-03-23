import React, { useEffect, useState } from "react";
import SuccessCard from "../components/SuccessCard";
import i18n from "../../i18n";
import PerformanceService from "../../service/PastPerformanceService";
import { ActivityIndicator } from "react-native";

export default function Futuresrate() {
    const [tipsData, setTipsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRate();
  }, []);

  const loadRate = async () => {
    try {
      const res = await PerformanceService.getCategoryPerformance("FUTURES");

      console.log("🔥 FUTURES RESPONSE:", res);

      const mapped = {
        oneDay: { total: 0, passed: 0, failed: 0 },
        oneWeek: { total: 0, passed: 0, failed: 0 },
        oneMonth: { total: 0, passed: 0, failed: 0 },
      };

      res.periods.forEach((p: any) => {
        const obj = {
          total: p.totalTips,
          passed: p.successTips,
          failed: p.totalTips - p.successTips,
        };

        if (p.period === "1D") mapped.oneDay = obj;
        if (p.period === "1W") mapped.oneWeek = obj;
        if (p.period === "1M") mapped.oneMonth = obj;
      });

      setTipsData(mapped);
    } catch (e) {
      console.log("❌ FUTURES RATE ERROR:", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !tipsData) {
    return <ActivityIndicator size="large" color="#1E2A78" />;
  }

  return (
    <SuccessCard
      title={i18n.t("futures_success_rate")}
      tipsData={tipsData}
    />
  );
}
