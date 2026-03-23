import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity
} from "react-native";

import Ionicons from "react-native-vector-icons/Ionicons";

export default function ImportantNoticeScreen({ navigation }: any) {

  const [accepted, setAccepted] = useState(false);

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Important Notice
      </Text>

      <ScrollView style={styles.content}>

        <Text style={styles.point}>
          • At SIVVG, our objective is to maintain high accuracy and
          consistent performance through disciplined technical analysis
          and structured market research.
        </Text>

        <Text style={styles.point}>
          • Trading tips and market insights are shared daily between
          8:00 PM to 9:00 PM to assist users in planning for the upcoming
          trading session.
        </Text>

        <Text style={styles.point}>
          • Portfolio reports are provided for transparency and
          informational purposes and are based on internally tracked
          trade data for performance reference only.
        </Text>

        <Text style={styles.point}>
          • Targets are monitored during market hours. For transparency
          and independent verification, reference links from public
          financial platforms such as Yahoo Finance and NSE may be
          provided.
        </Text>

        <Text style={styles.point}>
          • Stock market trading involves inherent risks, and market
          conditions may change rapidly without prior notice. We do not
          guarantee or assure fixed returns.
        </Text>

      </ScrollView>

      {/* Checkbox */}
      <TouchableOpacity
        style={styles.checkboxRow}
        onPress={() => setAccepted(!accepted)}
      >

        <Ionicons
          name={accepted ? "checkbox" : "square-outline"}
          size={22}
          color="#444"
        />

        <Text style={styles.checkboxText}>
          I have read and agree to the notice
        </Text>

      </TouchableOpacity>

      {/* Continue Button */}
      <TouchableOpacity
        disabled={!accepted}
        style={[
          styles.button,
          { opacity: accepted ? 1 : 0.4 }
        ]}
        onPress={() => navigation.replace("Tabs")}
      >

        <Text style={styles.buttonText}>
          Continue
        </Text>

      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#f5f5f5",
    padding:20
  },

  title:{
    fontSize:22,
    fontWeight:"700",
    textAlign:"center",
    marginTop:30,
    marginBottom:20
  },

  content:{
    flex:1
  },

  point:{
    fontSize:17,
    color:"#333",
    lineHeight:25,
    marginBottom:15
  },

  checkboxRow:{
    flexDirection:"row",
    alignItems:"center",
    marginTop:10
  },

  checkboxText:{
    marginLeft:8,
    color:"#444",
    fontSize:16
  },

  button:{
    backgroundColor:"#222",
    padding:14,
    borderRadius:25,
    alignItems:"center",
    marginTop:20
  },

  buttonText:{
    color:"#fff",
    fontWeight:"600",
    fontSize:16
  }

});