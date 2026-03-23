import React from "react";
import { View, Text, TouchableOpacity, Linking, Platform } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import Feather from "react-native-vector-icons/Feather";
import { useTheme } from "../../context/ThemeContext";
import { androidStyles } from "./TipsCard.android.styles";
import { iosStyles } from "./TipsCard.ios.styles";

const styles = Platform.OS === "ios" ? iosStyles : androidStyles;
interface Props {
  symbol: string;                 // AUROPHARMA.NS / KIRLOSBROS FEB FUT
  stockPrice?: number;            // 1440.5
  isBuy?: boolean;                // BUY / SELL

  // Equity / Futures
  t1?: number | null;
  t2?: number | null;
  t3?: number | null;
  t1Reached?: boolean;
  t2Reached?: boolean;
  t3Reached?: boolean;

  // Options
  isOptions?: boolean;
  atm?: number | null;
  otm?: number | null;
  targetPrice?: number | null;
  targetReached?: boolean;
}

export default function TipsCard({
  symbol,
  stockPrice,
  isBuy = true,
  t1,
  t2,
  t3,
  t1Reached = false,
  t2Reached = false,
  t3Reached = false,
  isOptions = false,
  atm,
  otm,
  targetPrice,
  targetReached = false,
}: Props) {

  const { isDark } = useTheme();

  const targets = [t1, t2, t3];

  // ---------------- PROGRESS CALCULATION ----------------
  let achievedCount = 0;

  if (!isOptions) {
    if (t1Reached) achievedCount++;
    if (t2Reached) achievedCount++;
    if (t3Reached) achievedCount++;
  } else {
    achievedCount = targetReached ? 1 : 0;
  }

  const totalTargets = isOptions ? 1 : 3;
  const progressPercent = Math.min((achievedCount / totalTargets) * 100, 100);

  const openYahoo = () =>
    Linking.openURL(`https://finance.yahoo.com/quote/${symbol}`);

  const openNSE = () =>
    Linking.openURL(`https://www.nseindia.com/get-quotes/equity?symbol=${symbol}`);

  return (
    <View style={[styles.card, isDark && styles.cardDark]}>
      {/* 🔷 HEADER */}
      <View style={styles.topRow}>
        <View style={styles.symbolStrip}>
          <Text style={styles.symbolText}
          numberOfLines={1}
            ellipsizeMode="tail" >
            {symbol}{stockPrice ? ` - ${stockPrice}` : ""}  
          </Text>

          <View style={styles.graphIcon}>
            <Ionicons name= {isBuy ? "trending-up":"trending-down"} size={18} color="#fff" />
          </View>

        </View>
        <TouchableOpacity
          style={[
            styles.buyBtn,
            { backgroundColor: isBuy ? "#3E8E5B" : "#E53935" },
          ]}
        >
          <Text style={styles.buyText}>{isBuy ? "BUY" : "SELL"}</Text>
        </TouchableOpacity>
      </View>

        {/* ================= EQUITY / FUTURES UI ================= */}
      {!isOptions && (
        <>
      {/* 🎯 TARGET LABELS */}
      <View style={styles.targetsRow}>
        {["T1", "T2", "T3"].map((label, index) => (
          
          <View
            key={label}
            style={[
              styles.targetBox,
              achievedCount > index && styles.targetBoxActive,
              isDark && styles.targetBoxDark,
              achievedCount > index && isDark && styles.targetBoxActiveDark,
            ]}
          >
            <Text style={styles.targetLabel}>{label}</Text>
          </View>
        ))}
      </View>

      {/* 🎯 TARGET VALUES */}
      <View style={styles.valuesRow}>
        {targets.map((value, index) => (
          <Text
            key={index}
            style={[
              styles.targetValue,
              isDark && styles.targetValueDark,
            ]}
          >
            {value}
          </Text>
        ))}
        
      </View>
       </>
      )}
       {/* ================= OPTIONS UI ================= */}
      {isOptions && (
        <>
          <View style={styles.targetsRow}>
            <View style={styles.targetBox}><Text style={styles.targetLabel}>ATM</Text></View>
            <View style={styles.targetBox}><Text style={styles.targetLabel}>OTM</Text></View>
            <View style={styles.targetBox}><Text style={styles.targetLabel}>TARGET</Text></View>
          </View>

          <View style={styles.valuesRow}>
            <Text style={styles.targetValue}>{atm}</Text>
            <Text style={styles.targetValue}>{otm}</Text>
            <Text style={styles.targetValue}>{targetPrice}</Text>
          </View>
        </>
      )}
      {/* 📊 PROGRESS BAR */}
      <View
        style={[
          styles.progressContainer,
          isDark && styles.progressContainerDark,
        ]}
      >
        <View
          style={[
            styles.progressFill,
            { width: `${progressPercent}%` },
          ]}
        />

        {progressPercent > 0 && (
          <View
            style={[
              styles.progressThumb,
              isDark && styles.progressThumbDark,
              { left: `${progressPercent}%` },
            ]}
          >
            <Feather name="check" size={16} color="#3E8E5B" />
          </View>
        )}
      </View>

      {/* 🔗 FOOTER */}
      <View style={styles.footer}>
        <Text style={styles.yahoo} onPress={openYahoo}>
          Yahoo!
        </Text>
        <Text style={[styles.divider, isDark && styles.dividerDark]}>
          {" "}
          |{" "}
        </Text>
        <Text style={styles.nse} onPress={openNSE}>
          NSE
        </Text>
      </View>
    </View>
  );
}


