import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  SafeAreaView,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import * as Animatable from "react-native-animatable";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import { BASE_URL } from "../config/api";

export default function AccountVerificationScreen({ navigation, route }) {
  const { identifier } = route.params || { identifier: "johndoe@gmail.com" };
  const [timer, setTimer] = useState(59);
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async () => {
    if (otpCode.length < 6) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please enter the 6-digit code",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier, otpCode }),
      });

      const data = await response.json();

      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Account verified successfully!",
        });
        navigation.navigate("Signin"); // Go to signin after verification
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Verification failed",
        });
      }
    } catch (error) {
      console.error("Verification error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "An error occurred during verification",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (timer > 0 || resending) {
      return;
    }

    setResending(true);
    try {
      const response = await fetch(
        `${BASE_URL}/auth/resend-verification-code`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ identifier }),
        },
      );

      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (response.ok) {
        setTimer(59);
        Toast.show({
          type: "success",
          text1: "Code Sent",
          text2: "A new verification code has been sent.",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Unable to resend code right now",
        });
      }
    } catch (error) {
      console.error("Resend code error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Network error while resending code",
      });
    } finally {
      setResending(false);
    }
  };

  // TIMER LOGIC
  useEffect(() => {
    if (timer === 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  // Minutes + Seconds
  const minutes = Math.floor(timer / 60);
  const seconds = timer % 60;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
        style={{ flex: 1 }}
      >
        <ImageBackground
          source={require("../assets/cover.png")}
          style={styles.bg}
          resizeMode="cover"
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* TOP IMAGE WITH BACK ICON */}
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

            {/* CARD */}
            <View style={styles.card}>
              <Text style={styles.title}>Account Verification</Text>

              <Text style={styles.subTitle}>
                Code has been sent to{" "}
                <Text style={styles.emailText}>{identifier}</Text>. Enter the
                code to verify your account.
              </Text>

              <Text style={styles.label}>Enter Code</Text>
              <TextInput
                style={styles.input}
                placeholder="6 Digit Code"
                placeholderTextColor="#B0B0B0"
                color="#000"
                keyboardType="number-pad"
                maxLength={6}
                value={otpCode}
                onChangeText={setOtpCode}
              />

              {/* RESEND TEXT + TIMER */}
              <View style={styles.resendContainer}>
                <Text style={styles.resendText}>Didn’t Receive Code? </Text>
                <TouchableOpacity
                  onPress={handleResendCode}
                  disabled={timer > 0 || resending}
                >
                  <Text
                    style={[
                      styles.resendBtnText,
                      (timer > 0 || resending) && styles.resendBtnDisabled,
                    ]}
                  >
                    {resending ? "Sending..." : "Resend Code"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* TIMER Styled MINUTES + SECONDS */}
              <Text style={styles.timerText}>
                Resend code in{" "}
                <Text style={styles.timerSeconds}>
                  {minutes < 10 ? `0${minutes}` : minutes}
                </Text>
                :
                <Text style={styles.timerSeconds}>
                  {seconds < 10 ? `0${seconds}` : seconds}
                </Text>
              </Text>
            </View>

            <View>
              <TouchableOpacity
                style={[styles.sendBtn, loading && { opacity: 0.7 }]}
                onPress={handleVerify}
                disabled={loading}
              >
                <Text style={styles.sendText}>
                  {loading ? "Verifying..." : "Verify Account"}
                </Text>
              </TouchableOpacity>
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
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: moderateScale(20),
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
    flex: 1,
    backgroundColor: "white",
    borderTopLeftRadius: moderateScale(30),
    borderTopRightRadius: moderateScale(30),
    marginTop: responsiveHeight(16),
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(20),
  },

  title: {
    fontSize: moderateScale(24),
    color: "#000",
    fontFamily: "PlusJakartaSans-Bold",
  },

  subTitle: {
    fontSize: moderateScale(15),
    color: "#A5A5A5",
    marginBottom: moderateScale(15),
    paddingRight: moderateScale(10),
    paddingVertical: moderateScale(9),
  },

  emailText: {
    color: "#563073",
    fontWeight: "semibold",
  },

  label: {
    marginBottom: moderateScale(5),
    fontSize: moderateScale(12),
    fontFamily: "PlusJakartaSans-Medium",
  },

  input: {
    borderWidth: 1,
    borderColor: "#e4e5e7ff",
    borderRadius: moderateScale(8),
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(12),
    marginTop: moderateScale(5),
  },

  resendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: moderateScale(20),
  },

  resendText: {
    fontSize: moderateScale(14),
    color: "#A5A5A5",
  },

  resendBtnText: {
    fontSize: moderateScale(14),
    color: "#563073",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },

  resendBtnDisabled: {
    color: "#A5A5A5",
    textDecorationLine: "none",
  },

  timerText: {
    textAlign: "center",
    marginTop: moderateScale(10),
    fontSize: moderateScale(12),
    color: "#A5A5A5",
  },

  timerSeconds: {
    color: "#FF0000",
    fontWeight: "semibold",
  },

  sendBtn: {
    position: "absolute",
    bottom: moderateScale(50),
    width: "90%",
    alignSelf: "center",
    backgroundColor: "#563073",
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(14),
  },
  sendText: {
    textAlign: "center",
    color: "white",
    fontSize: moderateScale(15),
    fontWeight: "700",
  },
});
