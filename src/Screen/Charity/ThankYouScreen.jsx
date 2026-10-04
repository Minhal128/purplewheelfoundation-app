import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";

const ThankYouScreen = () => {
  const navigation = useNavigation();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* TOPBAR */}
      <View animation="fadeInDown" duration={800} style={styles.topBar}>
        <TouchableOpacity
          style={styles.optionIconBox}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={moderateScale(18)} color="#000" />
        </TouchableOpacity>

        <Image
          source={require("../../assets/charitywelcome.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <TouchableOpacity onPress={() => navigation.navigate("Admin")}>
          <Image
            source={require("../../assets/menu.png")}
            style={styles.userIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      <Image
        animation="fadeIn"
        duration={1000}
        style={styles.thankImage}
        source={require("../../assets/thankyou.png")}
        resizeMode="contain"
      />

      <Text
        animation="fadeIn"
        duration={900}
        delay={600}
        style={styles.thankTitle}
      >
        Thank You For Your Donations
      </Text>

      <Text
        animation="fadeIn"
        duration={900}
        delay={650}
        style={styles.thankDesc}
      >
        “Thank you so much for your donation. Your generosity means everything
        to us and to the community we serve.”
      </Text>

      <View animation="fadeIn" duration={2000}>
        <TouchableOpacity style={styles.donateBtn}>
          <Text style={styles.donateText}>Save Receipt</Text>
          <Image
            source={require("../../assets/save.png")}
            style={styles.donateImg}
          />
        </TouchableOpacity>
      </View>

      <View style={{ height: responsiveHeight(3) }} />
    </ScrollView>
  );
};

export default ThankYouScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: responsiveWidth(5),
    backgroundColor: "#fff",
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: responsiveHeight(6),
  },

  logo: {
    width: responsiveWidth(30),
    height: responsiveHeight(4),
    marginTop: moderateScale(6),
  },

  userIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
  },

  optionIconBox: {
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#D9D9D9",
    borderWidth: 1,
    padding: 8,
    marginTop: moderateScale(2),
  },

  thankImage: {
    width: "100%",
    height: responsiveHeight(22),
    marginTop: responsiveHeight(10),
    resizeMode: "contain",
  },

  thankTitle: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    marginTop: responsiveHeight(3),
    textAlign: "center",
    color: "#121212",
  },

  thankDesc: {
    fontSize: moderateScale(13),
    color: "#555",
    marginTop: moderateScale(8),
    textAlign: "center",
    paddingHorizontal: moderateScale(5),
  },

  donateBtn: {
    backgroundColor: "#4F1A77",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(16),
    marginTop: responsiveHeight(1),
  },

  donateImg: {
    width: moderateScale(20),
    height: moderateScale(15),
    marginLeft: moderateScale(8),
    resizeMode: "contain",
    marginTop: moderateScale(2),
  },

  donateText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
});
