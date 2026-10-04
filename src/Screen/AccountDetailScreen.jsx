import React, { useState, useEffect, useMemo } from "react";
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

export default function AccountDetailScreen({ navigation }) {
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    dob: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");

      if (!token) {
        navigation.navigate("Signin");
        return;
      }

      const response = await fetch(`${BASE_URL}/auth/get-profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        const user = data.data;
        setProfile({
          fullName: user.fullName || "",
          email: user.email || "",
          dob: user.dob || "",
        });

        await AsyncStorage.setItem("user", JSON.stringify(user));
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Failed to fetch profile",
        });
      }
    } catch (error) {
      console.error("Fetch profile error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDobChange = (text) => {
    let clean = text.replace(/[^0-9]/g, "");
    if (clean.length > 8) clean = clean.substring(0, 8);

    let formatted = clean;
    if (clean.length > 4) {
      formatted = `${clean.substring(0, 2)}/${clean.substring(2, 4)}/${clean.substring(4)}`;
    } else if (clean.length > 2) {
      formatted = `${clean.substring(0, 2)}/${clean.substring(2)}`;
    }

    setProfile({ ...profile, dob: formatted });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");

      if (!token) {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Session expired. Please log in again.",
        });
        navigation.navigate("Signin");
        return;
      }

      const response = await fetch(`${BASE_URL}/auth/update-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...profile,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        if (data?.data) {
          await AsyncStorage.setItem("user", JSON.stringify(data.data));
        }
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Profile updated successfully",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Update failed",
        });
      }
    } catch (error) {
      console.error("Update profile error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "An error occurred while updating profile",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading profile...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ImageBackground
        source={require("../assets/cover.png")}
        style={styles.bg}
        resizeMode="cover"
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* LOGO AREA */}
        <View style={styles.centerImageContainer}>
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
          <View animation="slideInUp" duration={900} style={styles.card}>
            <Text style={styles.title}>Account Details</Text>

            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Name"
              placeholderTextColor="#B0B0B0"
              color="#000"
              value={profile.fullName}
              onChangeText={(text) =>
                setProfile({ ...profile, fullName: text })
              }
            />

            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="loremIpsum@gmail.com"
              placeholderTextColor="#B0B0B0"
              color="#000"
              value={profile.email}
              onChangeText={(text) => setProfile({ ...profile, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>Date of Birth</Text>
            <TextInput
              style={styles.input}
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#B0B0B0"
              color="#000"
              value={profile.dob}
              onChangeText={handleDobChange}
              keyboardType="number-pad"
              maxLength={10}
            />

            <Text style={styles.label}>Confirm Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your current password to save changes"
              placeholderTextColor="#B0B0B0"
              color="#000"
              secureTextEntry={true}
            />

            <View
              animation="slideInUp"
              duration={900}
              style={{ marginTop: moderateScale(20) }}
            >
              <TouchableOpacity
                style={[styles.sendBtn, saving && { opacity: 0.7 }]}
                onPress={handleSave}
                disabled={saving}
              >
                <Text style={styles.sendText}>
                  {saving ? "Saving..." : "Save Changes"}
                </Text>
              </TouchableOpacity>

              <Text style={styles.bottomText}>
                Powered by Purple Wheels Foundation
              </Text>
            </View>
          </View>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
    paddingTop: responsiveHeight(2),
    height: responsiveHeight(8),
  },

  centerImageContainer: {
    position: "absolute",
    top: responsiveHeight(9),
    width: "100%",
    alignItems: "center",
    zIndex: 1,
  },
  centerImage: {
    width: responsiveWidth(40),
    height: responsiveHeight(15),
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
    marginBottom: moderateScale(20),
    textAlign: "center",
  },
  label: {
    fontSize: moderateScale(14),
    fontFamily: "PlusJakartaSans-SemiBold",
    color: "#000",
    marginTop: moderateScale(15),
    marginBottom: moderateScale(5),
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    fontSize: moderateScale(16),
    fontFamily: "PlusJakartaSans-Medium",
    paddingVertical: moderateScale(8),
  },

  sendBtn: {
    backgroundColor: "#000",
    borderRadius: moderateScale(12),
    height: moderateScale(55),
    justifyContent: "center",
    alignItems: "center",
    marginTop: moderateScale(20),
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
