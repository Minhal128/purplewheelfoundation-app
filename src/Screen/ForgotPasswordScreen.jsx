import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as Animatable from "react-native-animatable";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import Toast from "react-native-toast-message";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { BASE_URL } from "../config/api";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email) {
      Toast.show({
        type: "error",
        text1: "Input Error",
        text2: "Please enter your email address",
      });
      return;
    }

    setLoading(true);
    try {
      const formattedIdentifier = email;

      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request Timeout")), 10000),
      );

      const fetchPromise = fetch(`${BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier: formattedIdentifier }),
      });

      // Race the fetch against the timeout
      const response = await Promise.race([fetchPromise, timeoutPromise]);

      let data;
      try {
        data = await response.json();
      } catch (jsonError) {
        throw new Error("Server returned invalid response");
      }

      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "OTP sent successfully!",
        });
        navigation.navigate("OTPVerification", {
          identifier: formattedIdentifier,
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Error occurred",
        });
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2:
          error.message === "Request Timeout"
            ? "Network timeout. Please check your connection."
            : "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ImageBackground
          source={require("../assets/cover.png")}
          style={styles.bg}
          resizeMode="cover"
        >
          {/* LOGO AREA WITH BACK BUTTON */}
          <View style={styles.centerImageContainer}>
            <TouchableOpacity
              style={styles.backIcon}
              onPress={() => navigation.goBack()}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={20}
                color="#000"
              />
            </TouchableOpacity>

            <Image
              source={require("../assets/center.png")}
              style={styles.centerImage}
              resizeMode="contain"
            />
          </View>

          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
          >
            {/* CARD */}
            <View style={styles.card}>
              <Text style={styles.title}>Forgot Password</Text>
              <Text style={styles.subTitle}>
                Enter your email address to receive a verification code
              </Text>

              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Email Address"
                  placeholderTextColor="#B0B0B0"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <TouchableOpacity
                style={[styles.sendBtn, loading && { opacity: 0.7 }]}
                onPress={handleSendCode}
                disabled={loading}
              >
                <Text style={styles.sendText}>
                  {loading ? "Sending Code..." : "Send Verification Code"}
                </Text>
              </TouchableOpacity>

              <Text style={styles.bottomText}>
                Powered by Purple Wheels Foundation
              </Text>
            </View>
          </ScrollView>
        </ImageBackground>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },

  centerImageContainer: {
    position: "absolute",
    top: responsiveHeight(9),
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: moderateScale(20),
    zIndex: 1,
  },
  backIcon: {
    position: "absolute",
    left: moderateScale(20),
    backgroundColor: "white",
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
  centerImage: {
    width: responsiveWidth(35),
    height: responsiveHeight(3),
  },

  card: {
    backgroundColor: "#fff",
    borderTopLeftRadius: moderateScale(30),
    borderTopRightRadius: moderateScale(30),
    marginTop: responsiveHeight(22),
    paddingHorizontal: responsiveWidth(6),
    paddingTop: moderateScale(30),
    paddingBottom: moderateScale(40),
    flex: 1,
  },
  title: {
    fontSize: moderateScale(22),
    fontFamily: "PlusJakartaSans-Bold",
    color: "#000",
    marginBottom: moderateScale(8),
    textAlign: "center",
  },
  subTitle: {
    fontSize: moderateScale(14),
    fontFamily: "PlusJakartaSans-Medium",
    color: "#666",
    textAlign: "center",
    marginBottom: moderateScale(30),
  },
  label: {
    fontSize: moderateScale(14),
    fontFamily: "PlusJakartaSans-SemiBold",
    color: "#000",
    marginTop: moderateScale(15),
    marginBottom: moderateScale(5),
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    paddingVertical: moderateScale(5),
  },
  input: {
    fontSize: moderateScale(16),
    fontFamily: "PlusJakartaSans-Medium",
    color: "#000",
    paddingVertical: moderateScale(5),
  },
  countryPickerButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: moderateScale(10),
    paddingRight: moderateScale(5),
    borderRightWidth: 1,
    borderRightColor: "#E0E0E0",
  },
  sendBtn: {
    backgroundColor: "#000",
    borderRadius: moderateScale(12),
    height: moderateScale(55),
    justifyContent: "center",
    alignItems: "center",
    marginTop: moderateScale(30),
  },
  sendText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontFamily: "PlusJakartaSans-Bold",
  },
  bottomText: {
    textAlign: "center",
    marginTop: moderateScale(30),
    color: "#B0B0B0",
    fontSize: moderateScale(12),
    fontFamily: "PlusJakartaSans-Medium",
  },
});
