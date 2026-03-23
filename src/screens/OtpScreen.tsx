import React, { useRef, useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  Platform,
  Alert,
} from "react-native";

import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";

import { useTheme } from "../context/ThemeContext";
import i18n from "../i18n";
import { LanguageContext } from "../context/LanguageContext";

import { androidStyles } from "./OtpScreen.android.styles";
import { iosStyles } from "./OtpScreen.ios.styles";
import AuthService from "../service/AuthService";
import FCMService from "../service/fcmService";

export default function OtpScreen({ navigation, route }: any) {

  const { theme } = useTheme();
  const { reloadKey } = useContext(LanguageContext);

  const isLight = theme === "light";


  const styles = Platform.OS === "ios" ? iosStyles : androidStyles;


  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [isOtpValid, setIsOtpValid] = useState<boolean | null>(null);


  const params = route?.params || {};
  const userId = params.userId;
  const flow = params.flow;

  const OTP_DURATION = 60; // seconds
  const [secondsLeft, setSecondsLeft] = useState(OTP_DURATION);
  const [canResend, setCanResend] = useState(false);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };


  useEffect(() => {
    if (secondsLeft === 0) {
      setCanResend(true);
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer); // ✅ cleanup (production important)
  }, [secondsLeft]);


 useEffect(() => {
  if (!userId || !flow) {
    Alert.alert("Error", "Session expired. Please login again.");
    navigation.replace("Login");
  }
}, []);

  const inputRefs = Array.from({ length: 6 }, () => useRef<TextInput>(null));

  // -------- OTP CHANGE ----------
  const handleOtpChange = (value: string, index: number) => {
    if (/^\d$/.test(value) || value === "") {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value !== "" && index < 5) {
        inputRefs[index + 1].current?.focus();
      }
    }
  };

  // -------- VERIFY OTP ----------
  const handleVerify = async () => {
    if (otp.some(d => d === "")) {
      Alert.alert("Error", "Enter complete OTP");
      return;
    }

    const code = otp.join("").trim();

    if (code.length !== 6) {
      Alert.alert("Error", "OTP must be 6 digits");
      return;
    }
const payload = {
  userId: userId.trim(),
  otp: code.trim(),
};

try {
  setLoading(true);

  const response = await AuthService.verifyOtp(payload);

  setLoading(false);

  // ❌ OTP invalid
  if (!response.success) {
    Alert.alert("Error", response.message || "Invalid OTP");
    return;
  }

  // ✅ Register FCM (background, navigation block avvakudadhu)
  try {
    await FCMService.registerToken();
  } catch (e) {
    console.log("FCM register failed:", e);
  }

  Alert.alert("Success", "OTP verified successfully", [
    {
      text: "OK",
      onPress: () => {
        if (flow === "LOGIN") {
          navigation.replace("ImportantNotice");
        } else if (flow === "CHANGE_PASSWORD") {
          navigation.replace("ChangePassword", { userId });
        }
      },
    },
  ]);

} catch (error: any) {
  setLoading(false);
  Alert.alert("Error", "Invalid OTP");
}
  }

  // -------- RESEND OTP ----------
 const handleResend = async () => {
  if (!canResend) return;

  try {
    await AuthService.resendOtp({ userId: userId.trim() });

    Alert.alert("Success", "OTP resent successfully");

    setOtp(["", "", "", "", "", ""]);
    inputRefs[0].current?.focus();

    setSecondsLeft(OTP_DURATION);
    setCanResend(false);

  } catch (error) {
    Alert.alert("Error", "Failed to resend OTP");
  }
};

  return (
    <View key={reloadKey} style={{ flex: 1 }}>
      <ImageBackground
        source={require("../../assets/images/otp.png")}
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["rgba(255,46,76,0.85)", "rgba(30,42,120,0.85)"]}
          style={styles.container}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={30} color="#FFF" />
          </TouchableOpacity>

          <View
            style={[
              styles.card,
              {
                backgroundColor: isLight
                  ? "rgba(255,255,255,0.2)"
                  : "rgba(0,0,0,0.30)",
              },
            ]}
          >
            <Text style={[styles.title, { color: "#FFF" }]}>
              {i18n.t("otp_verification")}
            </Text>

            <Text style={[styles.subtitle, { color: "#FFF", opacity: 0.9 }]}>
              {i18n.t("otp_subtitle")}
            </Text>

            <View style={styles.otpRow}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={inputRefs[index]}
                  style={[
                    styles.otpBox,
                    {
                      backgroundColor: isLight
                        ? "#FFF"
                        : "rgba(0,0,0,0.55)",
                      color: isLight ? "#162F7A" : "#F8FAFC",
                    },
                    isOtpValid === true && styles.successBorder,
                    isOtpValid === false && styles.errorBorder,
                  ]}
                  keyboardType="numeric"
                  maxLength={1}
                  value={digit}
                  onChangeText={(val) =>
                    handleOtpChange(val, index)
                  }
                  placeholderTextColor="#94A3B8"
                />
              ))}
            </View>

            <View style={styles.resendRow}>
              <TouchableOpacity
                onPress={handleResend}
                disabled={!canResend}>
                <Text
                  style={[
                    styles.resendText,
                    {
                      color: canResend
                        ? (isLight ? "#01d5ff" : "#60A5FA")
                        : "#999",
                    },

                  ]}
                >
                  {i18n.t("resend_otp")}
                </Text>
              </TouchableOpacity>

              <Text style={[styles.timerText, { color: "#FFF" }]}>
                {formatTime(secondsLeft)}
              </Text>
            </View>

           <TouchableOpacity
  disabled={loading}
  style={[
    styles.verifyBtn,
    {
      backgroundColor: isLight ? "#FFF" : "#1a1a1a",
      opacity: loading ? 0.6 : 1,
    },
  ]}
  onPress={handleVerify}
>
            
              <Text
                style={[
                  styles.verifyText,
                  { color: isLight ? "#162F7A" : "#F8FAFC" },
                ]}
              >
                {i18n.t("verify_otp")}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}
