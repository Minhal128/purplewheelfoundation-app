import React, { useState } from "react";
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
import Toast from "react-native-toast-message";
import { BASE_URL } from "../config/api";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function NewPasswordScreen({ navigation, route }) {
  const { identifier, code } = route.params || {};
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!password || !confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please fill in all fields",
      });
      return;
    }

    if (password !== confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Passwords do not match",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier,
          code,
          newPassword: password,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Password reset successful!",
        });
        navigation.navigate("Signin");
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Reset failed",
        });
      }
    } catch (error) {
      console.error("Reset password error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "An error occurred during reset",
      });
    } finally {
      setLoading(false);
    }
  };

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
              {/* INPUTS AREA */}
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Create New Password</Text>
                <Text style={styles.subTitle}>
                  Please enter and confirm your new password. You will need to
                  login after you reset.
                </Text>

                {/* PASSWORD */}
                <Text style={styles.labelPass}>Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Password"
                    placeholderTextColor="#B0B0B0"
                    secureTextEntry={!passwordVisible}
                    color="#000"
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setPasswordVisible(!passwordVisible)}
                  >
                    <MaterialCommunityIcons
                      name={passwordVisible ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#ACB5BB"
                    />
                  </TouchableOpacity>
                </View>

                {/* CONFIRM PASSWORD */}
                <Text style={styles.labelPass}>Confirm Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Confirm Password"
                    placeholderTextColor="#B0B0B0"
                    secureTextEntry={!confirmPasswordVisible}
                    color="#000"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setConfirmPasswordVisible(!confirmPasswordVisible)
                    }
                  >
                    <MaterialCommunityIcons
                      name={
                        confirmPasswordVisible
                          ? "eye-off-outline"
                          : "eye-outline"
                      }
                      size={20}
                      color="#ACB5BB"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.loginBtn, loading && { opacity: 0.7 }]}
                onPress={handleReset}
                disabled={loading}
              >
                <Text style={styles.loginText}>
                  {loading ? "Resetting..." : "Reset Password"}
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
    justifyContent: "space-between",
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
    fontSize: moderateScale(14),
    color: "#A5A5A5",
    marginBottom: moderateScale(10),
    paddingVertical: moderateScale(9),
  },

  labelPass: {
    marginTop: moderateScale(15),
    fontSize: moderateScale(12),
    fontFamily: "PlusJakartaSans-Medium",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e4e5e7ff",
    borderRadius: moderateScale(8),
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(12),
    marginTop: moderateScale(5),
  },
  passwordInput: { flex: 1 },

  loginBtn: {
    backgroundColor: "#563073",
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(14),
    borderRadius: moderateScale(14),
    marginBottom: moderateScale(50),
  },
  loginText: {
    textAlign: "center",
    color: "white",
    fontSize: moderateScale(15),
    fontWeight: "700",
  },
});
