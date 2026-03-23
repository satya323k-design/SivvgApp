import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";

import MapView, { Marker } from "react-native-maps";
import LinearGradient from "react-native-linear-gradient";
import Icon from "react-native-vector-icons/Ionicons";
import ContactService, { ContactType } from "../service/ContactService";
import i18n from "../i18n";
import { LanguageContext } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

/* ✅ Platform styles loader */
const styles =
  Platform.OS === "ios"
    ? require("./Contact.styles.ios").default
    : require("./Contact.styles.android").default;

interface ContactButtonProps {
  icon: string;
  title: string;
  subtitle: string;
  onPress?: () => void;
  isDark: boolean;
}

const ContactButton: React.FC<ContactButtonProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  isDark,
}) => (
  <View
    style={[
      styles.shadowWrapper,
      { backgroundColor: isDark ? "rgba(0,0,0,0.50)" : "#1e2a78" },
    ]}
  >
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: isDark ? "rgba(0,0,0,0.55)" : "#ffffff",
          borderColor: isDark ? "#ebe7eb" : "#1e2a78",
        },
      ]}
      onPress={onPress}
    >
      <Icon name={icon} size={22} color={isDark ? "#E5E7EB" : "#1e2a78"} />

      <View style={styles.btnTextContainer}>
        <Text
          style={[styles.btnTitle, { color: isDark ? "#E5E7EB" : "#1e2a78" }]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.btnSubtitle,
            { color: isDark ? "#E5E7EB" : "#1e2a78" },
          ]}
        >
          {subtitle}
        </Text>
      </View>

      <Icon
        name="chevron-forward"
        size={22}
        color={isDark ? "#E5E7EB" : "#1e2a78"}
      />
    </TouchableOpacity>
  </View>
);

export default function ContactScreen({ navigation }: any) {
  const { theme } = useTheme();
  const { reloadKey } = useContext(LanguageContext);
  const isDark = theme === "dark";

  //const [modalVisible, setModalVisible] = useState(false);
  //const [modalType, setModalType] =
    //useState<"callback" | "email" | "chat" | null>(null);
const [modalVisible, setModalVisible] = useState(false);
const [confirmModal, setConfirmModal] = useState(false);
const [modalType, setModalType] = useState<ContactType | null>(null);
const [message, setMessage] = useState("");
const [sending, setSending] = useState(false);

  const initialRegion = {
    latitude: 17.7511,
    longitude: 83.2869,
    latitudeDelta: 0.012,
    longitudeDelta: 0.012,
  };

  const openModal = (type: ContactType) => {

  if (type === "CALLBACK") {
    setConfirmModal(true);
    return;
  }

  setModalType(type);
  setModalVisible(true);
};
  //  const openModal = (type: ContactType) => {
  //   setModalType(type);
  //   setModalVisible(true);
  // };

  const closeModal = () => {
    setModalVisible(false);

    setTimeout(() => {
      setModalType(null);
      setMessage("");
    }, 200);
  };


    const confirmCallback = async () => {
  try {

    await ContactService.sendContactRequest(
      "CALLBACK",
      "Request callback"
    );
    Alert.alert("Success", "Request submitted successfully");

    setConfirmModal(false);

  } catch (error: any) {

    Alert.alert("Error", error.message);
  }
};
 
   const handleSend = async () => {
    if (!modalType) {
      Alert.alert("Error", "Request type not selected");
      return;
    }

    if (!message.trim()) {
      Alert.alert("Error", "Please enter message");
      return;
    }

    try {
      setSending(true);

      await ContactService.sendContactRequest(
        modalType,
        message.trim()
      );

      Alert.alert("Success", "Request submitted successfully");

      closeModal();

    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <View
      key={reloadKey}
      style={[
        styles.container,
        { backgroundColor: isDark ? "rgba(0,0,0,0.90)" : "#fff" },
      ]}
    >
      {/* MAP */}
      <View style={styles.map}>
        <MapView
          style={StyleSheet.absoluteFillObject}
          initialRegion={initialRegion}
        >
          <Marker
            coordinate={{ latitude: 17.7511, longitude: 83.2869 }}
            title={i18n.t("contact_location")}
            description={i18n.t("contact_address")}
          />
        </MapView>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <LinearGradient
            colors={isDark ? ["#1a1a1a", "#0F172A"] : ["#ff2e4c", "#1e2a78"]}
            style={styles.backGradient}
          >
            <Icon name="chevron-back" size={28} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* CARD */}
      <LinearGradient colors={["#ff2e4c", "#1e2a78"]} style={styles.card}>
        <Text style={styles.title}>{i18n.t("contact_us")}</Text>
        <View style={styles.titleUnderline} />

        <Text style={styles.subtitle}>
          {i18n.t("contact_question")}
        </Text>

        <ContactButton
          icon="call-outline"
          title={i18n.t("request_callback")}
          subtitle={i18n.t("request_callback_sub")}
          onPress={() => openModal("CALLBACK")}
          isDark={isDark}
        />

        <ContactButton
          icon="mail-outline"
          title={i18n.t("write_to_us")}
          subtitle={i18n.t("write_to_us_sub")}
          onPress={() => openModal("EMAIL")}
          isDark={isDark}
        />

        <ContactButton
          icon="chatbubble-outline"
          title={i18n.t("chat_with_us")}
          subtitle={i18n.t("chat_with_us_sub")}
          onPress={() => openModal("CHAT")}
          isDark={isDark}
        />
      </LinearGradient>

      {/* MODAL */}
      <Modal transparent visible={modalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalBox,
              { backgroundColor: isDark ? "#1a1a1a" : "#fff" },
            ]}
          >
            <Text style={styles.modalTitle}>
              {modalType === "EMAIL" && i18n.t("write_to_us")}
              {modalType === "CHAT" && i18n.t("chat_with_us")}
            </Text>

            <TextInput
              placeholder={i18n.t("type_message")}
              multiline
               value={message}
              onChangeText={setMessage}
              style={styles.input}
            />

            <TouchableOpacity style={styles.sendBtn} disabled={sending} onPress={handleSend}>
              <Text style={styles.sendText}>
                {sending ? "Sending..." : i18n.t("send")}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={closeModal}>
              <Text style={styles.closeText}>
                {i18n.t("cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={confirmModal} animationType="fade">
  <View style={styles.modalOverlay}>
    
    <View
      style={[
        styles.modalBox,
        { backgroundColor: isDark ? "#1a1a1a" : "#fff" },
      ]}
    >

      <Text style={styles.modalTitle}>
        {i18n.t("request_callback")}
      </Text>

      <Text style={{ textAlign: "center", marginVertical: 12 }}>
        We will reach you in 24 hours
      </Text>

      <View style={styles.confirmButtons}>

        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={confirmCallback}
        >
          <Text style={styles.confirmText}>Confirm</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => setConfirmModal(false)}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>

      </View>

    </View>

  </View>
</Modal>
    </View>
  );
}
