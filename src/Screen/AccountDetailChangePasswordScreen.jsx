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
} from "react-native";
import * as Animatable from "react-native-animatable";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import { BASE_URL } from "../config/api";

export default function AccountDetailChangePasswordScreen({ navigation }) {
  const [oldPasswordVisible, setOldPasswordVisible] = useState(false);
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  const [rememberMe, setRememberMe] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please fill in all fields",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "New passwords do not match",
      });
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        // The original code navigated to Signin, but the diff removes this.
        // If navigation to Signin is still desired, it should be added back.
        // For now, following the diff's implicit removal.
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Authentication token not found. Please sign in again.",
        });
        return;
      }

      const response = await fetch(`${BASE_URL}/auth/update-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          oldPassword,
          newPassword,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Password updated successfully!",
        });
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        // navigation.goBack(); // Removed as per diff
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Update failed",
        });
      }
    } catch (error) {
      console.error("Update password error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "An error occurred during update",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ImageBackground
        source={require("../assets/cover.png")}
        style={styles.bg}
        resizeMode="cover"
      >
        <View style={styles.centerImageContainer}>
          <TouchableOpacity
            style={styles.backIcon}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color="#000" />
          </TouchableOpacity>

          <Image
            source={require("../assets/center.png")}
            style={styles.centerImage}
            resizeMode="contain"
          />
        </View>

        {/* CARD */}
        <View animation="slideInUp" duration={900} style={styles.card}>
          {/* INPUTS AREA */}
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Create New Password</Text>

            {/* OLD PASSWORD */}
            <Text style={styles.labelPass}>Old Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Old Password"
                placeholderTextColor="#B0B0B0"
                secureTextEntry={!oldPasswordVisible}
                color="#000"
                value={oldPassword}
                onChangeText={setOldPassword}
              />
              <TouchableOpacity
                onPress={() => setOldPasswordVisible(!oldPasswordVisible)}
              >
                <MaterialCommunityIcons
                  name={oldPasswordVisible ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#ACB5BB"
                />
              </TouchableOpacity>
            </View>

            {/* NEW PASSWORD */}
            <Text style={styles.labelPass}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="New Password"
                placeholderTextColor="#B0B0B0"
                secureTextEntry={!newPasswordVisible}
                color="#000"
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <TouchableOpacity
                onPress={() => setNewPasswordVisible(!newPasswordVisible)}
              >
                <MaterialCommunityIcons
                  name={newPasswordVisible ? "eye-off-outline" : "eye-outline"}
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
                    confirmPasswordVisible ? "eye-off-outline" : "eye-outline"
                  }
                  size={20}
                  color="#ACB5BB"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.rememberContainer}>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => setRememberMe(!rememberMe)}
              >
                <MaterialCommunityIcons
                  name={
                    rememberMe ? "checkbox-marked" : "checkbox-blank-outline"
                  }
                  size={18}
                  color="#A5A5A5"
                />
              </TouchableOpacity>
              <Text style={styles.rememberText}>Remember me</Text>

              <TouchableOpacity
                style={{ marginLeft: "auto" }}
                onPress={() => navigation.navigate("ForgotPassword")}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* RESET PASSWORD BUTTON */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && { opacity: 0.7 }]}
            onPress={handleResetPassword}
            disabled={loading}
          >
            <Text style={styles.loginText}>
              {loading ? "Resetting..." : "Reset Password"}
            </Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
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
    marginBottom: moderateScale(50),
  },
  loginText: {
    textAlign: "center",
    color: "white",
    fontSize: moderateScale(15),
    fontWeight: "700",
  },

  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(10),
  },
  checkbox: { marginRight: 5 },
  rememberText: {
    fontSize: moderateScale(12),
    color: "#A5A5A5",
    fontFamily: "PlusJakartaSans-Medium",
  },
  forgotText: {
    fontSize: moderateScale(12),
    color: "#563073",
    fontFamily: "PlusJakartaSans-SemiBold",
    marginTop: moderateScale(4),
    marginLeft: "auto",
  },
});
