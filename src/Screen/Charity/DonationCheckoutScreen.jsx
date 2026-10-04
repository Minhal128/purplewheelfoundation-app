import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import { BASE_URL } from "../../config/api";

const DonationCheckoutScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const campaignId = route.params?.campaignId;
  const campaign = route.params?.campaign;
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDonate = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please enter a valid amount",
      });
      return;
    }
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(`${BASE_URL}/charity/donate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ campaignId, amount: parseFloat(amount) }),
      });
      const data = await response.json();
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Thank You!",
          text2: "Donation recorded successfully",
        });
        navigation.navigate("ThankYou");
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Donation failed",
        });
      }
    } catch (error) {
      Toast.show({ type: "error", text1: "Error", text2: "Network error" });
    } finally {
      setLoading(false);
    }
  };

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

        <View style={styles.rightIcons}>
          <TouchableOpacity
            onPress={() => navigation.navigate("AccountSettings")}
          >
            <Image
              source={require("../../assets/profileicon.png")}
              style={styles.profileIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("Admin")}>
            <Image
              source={require("../../assets/menu.png")}
              style={styles.userIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      <View
        animation="fadeIn"
        duration={900}
        delay={200}
        style={styles.titleRow}
      >
        <Text style={styles.title}>Make A donation</Text>
        <View style={styles.titleLine} />
      </View>

      {/* DONATION BOX */}
      <View animation="fadeInUp" duration={900} delay={300} style={styles.box}>
        <View style={[styles.rowBetweenTop, styles.rowBorder]}>
          <Text style={styles.boxTitle}>{campaign?.purpose || "Campaign"}</Text>
          <Text style={styles.emergency}>{campaign?.status || "Active"}</Text>
        </View>

        <View style={[styles.rowBetweenBottom, styles.rowBorder]}>
          <Text style={styles.goalTitle}>Donations Goal</Text>
          <Text style={styles.goalTitle}>Raised Donations</Text>
        </View>

        <View style={[styles.rowBetweenBottom, styles.rowBorder]}>
          <Text style={styles.goalValueRight}>
            ${campaign?.goalAmount?.toLocaleString() || "0"}
          </Text>

          <Text style={styles.goalValueRight}>
            ${campaign?.raisedAmount?.toLocaleString() || "0"}
          </Text>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.volunteerBtn}
            onPress={() => navigation.navigate("VolunterApp")}
          >
            <Text style={styles.volunteerText}>Volunteer</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.shareBtn}>
            <Text style={styles.shareText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* AMOUNT INPUT */}
      <View
        animation="fadeInUp"
        duration={900}
        delay={400}
        style={styles.inputContainer}
      >
        <TextInput
          placeholder="Amount"
          placeholderTextColor="#777"
          style={styles.input}
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />
        <Text style={styles.dollar}>$</Text>
      </View>

      {/* PAYMENT METHOD */}
      <View animation="fadeInUp" duration={900} delay={500}>
        <TouchableOpacity style={styles.paymentBox}>
          <Text style={styles.paymentText}>Payment Method</Text>
          <Ionicons
            name="caret-forward"
            size={moderateScale(20)}
            color="#D9D9D9"
          />
        </TouchableOpacity>
      </View>

      {/* THANK YOU SECTION */}
      <Text
        animation="fadeIn"
        duration={900}
        delay={600}
        style={styles.thankTitle}
      >
        Thank You for Your Support
      </Text>

      <Text
        animation="fadeIn"
        duration={900}
        delay={650}
        style={styles.thankDesc}
      >
        Your contribution directly supports our active campaigns and helps us
        reach our funding goals faster. Every donation, no matter the size,
        makes a significant impact on our mission to empower communities.
      </Text>

      <View style={styles.separator} />

      <View animation="fadeInUp" duration={900} delay={700}>
        <View style={styles.rowBetween}>
          <Text style={styles.summaryText}>Subtotal</Text>
          <Text style={styles.summaryValue}>${amount || "0.00"}</Text>
        </View>

        <View style={styles.rowBetween}>
          <Text style={styles.summaryText}>Misc</Text>
          <Text style={styles.summaryValue}>$0.00</Text>
        </View>

        <View style={styles.rowBetween}>
          <Text style={styles.totalText}>Total</Text>
          <Text style={styles.totalValue}>${amount || "0.00"}</Text>
        </View>
      </View>

      {/* DONATE BUTTON */}
      <View animation="pulse" iterationCount="infinite" duration={2000}>
        <TouchableOpacity
          style={[styles.donateBtn, loading && { opacity: 0.7 }]}
          onPress={handleDonate}
          disabled={loading}
        >
          <Text style={styles.donateText}>
            {loading ? "Processing..." : "Donate"}
          </Text>
          <Image
            source={require("../../assets/hand.png")}
            style={styles.donateImg}
          />
        </TouchableOpacity>
      </View>

      <View style={{ height: responsiveHeight(3) }} />
    </ScrollView>
  );
};

export default DonationCheckoutScreen;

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
  profileIcon: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: moderateScale(50),
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(14),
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

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: responsiveHeight(2),
  },

  title: {
    fontSize: moderateScale(22),
    fontWeight: "600",
    color: "#121212",
  },

  titleLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#B5B4B4",
    marginLeft: moderateScale(10),
    marginTop: moderateScale(6),
  },

  box: {
    borderWidth: 2,
    borderColor: "#563073",
    borderRadius: moderateScale(14),
    marginTop: responsiveHeight(2),
    paddingVertical: moderateScale(10),
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: moderateScale(0),
  },

  rowBetweenTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: moderateScale(15),
    paddingBottom: moderateScale(10),
  },

  rowBetweenBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: moderateScale(15),
  },

  boxTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#121212",
  },

  emergency: {
    fontSize: moderateScale(12),
    fontWeight: "400",
    color: "#121212",
  },

  goalTitle: {
    fontSize: moderateScale(12),
    color: "#555",
  },

  goalValueRight: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    textAlign: "right",
    color: "#121212",
  },

  buttonRow: {
    flexDirection: "row",
    paddingHorizontal: moderateScale(15),
    marginTop: moderateScale(10),
  },

  volunteerBtn: {
    paddingVertical: moderateScale(3),
    paddingHorizontal: moderateScale(18),
    backgroundColor: "#563073",
    borderRadius: moderateScale(6),
    marginRight: moderateScale(10),
  },

  volunteerText: {
    color: "#fff",
    fontWeight: "600",
  },

  shareBtn: {
    paddingVertical: moderateScale(3),
    paddingHorizontal: moderateScale(18),
    backgroundColor: "#fff",
    borderRadius: moderateScale(6),
    borderColor: "#563073",
    borderWidth: 1,
  },

  shareText: {
    color: "#333",
    fontWeight: "600",
  },

  inputContainer: {
    width: "100%",
    borderWidth: 1,
    borderRadius: moderateScale(14),
    borderColor: "#4F1A77",
    marginTop: responsiveHeight(2),
    flexDirection: "row",
    alignItems: "center",
    paddingRight: moderateScale(20),
  },

  input: {
    flex: 1,
    padding: moderateScale(10),
    fontSize: moderateScale(15),
  },

  dollar: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#A4A4A4",
  },

  paymentBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#4F1A77",
    borderRadius: moderateScale(14),
    padding: moderateScale(12),
    marginTop: responsiveHeight(2),
  },

  paymentText: {
    fontSize: moderateScale(16),
  },

  thankTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    marginTop: responsiveHeight(2),
  },

  thankDesc: {
    fontSize: moderateScale(13),
    color: "#555",
    marginTop: moderateScale(5),
  },

  separator: {
    height: 1,
    backgroundColor: "#B5B4B4",
    width: "100%",
    marginTop: responsiveHeight(2),
  },

  summaryText: {
    fontSize: moderateScale(14),
    color: "#444",
    marginTop: moderateScale(10),
  },

  summaryValue: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    marginTop: moderateScale(10),
  },

  totalText: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    marginTop: moderateScale(10),
  },

  totalValue: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    marginTop: moderateScale(10),
  },

  donateBtn: {
    backgroundColor: "#4F1A77",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(16),
    marginTop: responsiveHeight(3),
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
