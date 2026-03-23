import React, { useState, useEffect } from "react";
import {
  View,
  Modal,
  Text,
  TouchableOpacity,
  StyleSheet
} from "react-native";

import PortfolioScreenTab from "./tabs/portfolio"
import { useNavigation } from "@react-navigation/native";
import CommonHeader from "./components/CommonHeader";

 type PortfolioProps = {
  hideHeader?: boolean;
};

 export default function PortfolioScreen({ hideHeader = false }: PortfolioProps) {

  const navigation:any = useNavigation();
  const [showPopup, setShowPopup] = useState(false);

  return (

    <View style={{ flex: 1 }}>

      <CommonHeader
  title="Portfolio"
  navigation={navigation}
  previewMode={true}
/>

      <PortfolioScreenTab
  previewMode={true}
  hideHeader={true}   // 🔥 add this
  openSignupPopup={() => setShowPopup(true)}
/>

      <Modal
        transparent
        visible={showPopup}
        animationType="fade"
      >

        <View style={styles.overlay}>
          <View style={styles.popup}>

            <Text style={styles.title}>
              Create Free Account
            </Text>

            <Text style={styles.desc}>
              Sign up to unlock portfolio tracking and trading insights.
            </Text>

            <TouchableOpacity
              style={styles.signupBtn}
              onPress={() => navigation.navigate("Register")}
            >
              <Text style={styles.signupText}>Sign Up</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowPopup(false)}>
              <Text style={styles.skip}>Maybe Later</Text>
            </TouchableOpacity>

          </View>
        </View>

      </Modal>

    </View>
  );

}

const styles = StyleSheet.create({

  overlay:{
    flex:1,
    justifyContent:"center",
    alignItems:"center",
    backgroundColor:"rgba(0,0,0,0.6)"
  },

  popup:{
    width:"82%",
    backgroundColor:"#fff",
    borderRadius:20,
    padding:26,
    alignItems:"center"
  },

  title:{
    fontSize:22,
    fontWeight:"700",
    marginBottom:10
  },

  desc:{
    textAlign:"center",
    marginBottom:20,
    color:"#444"
  },

  signupBtn:{
    backgroundColor:"#FF2E4C",
    paddingVertical:12,
    paddingHorizontal:30,
    borderRadius:10
  },

  signupText:{
    color:"#fff",
    fontWeight:"700",
    fontSize:16
  },

  skip:{
    marginTop:14,
    color:"#777"
  }

});