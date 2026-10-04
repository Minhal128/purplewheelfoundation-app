import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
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

export default function AccountSettingsScreen({ navigation }) {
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
          <View>
            {/* Account Detail */}
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate("AccountDetail")}
            >
              <Text style={styles.rowText}>Account Details</Text>
              <MaterialCommunityIcons
                name="arrow-right"
                size={20}
                color="#121212"
              />
            </TouchableOpacity>

            {/* Change Password */}
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate("AccountDetailChangePassword")}
            >
              <Text style={styles.rowText}>Change Password</Text>
              <MaterialCommunityIcons
                name="arrow-right"
                size={20}
                color="#121212"
              />
            </TouchableOpacity>

            {/* Logout */}
            <TouchableOpacity
              style={[
                styles.row,
                { borderColor: "#FF3B30", marginTop: moderateScale(20) },
              ]}
              onPress={async () => {
                await AsyncStorage.removeItem("accessToken");
                await AsyncStorage.removeItem("user");
                Toast.show({
                  type: "success",
                  text1: "Logged Out",
                  text2: "You have been successfully logged out.",
                });
                navigation.reset({
                  index: 0,
                  routes: [{ name: "Signin" }],
                });
              }}
            >
              <Text style={[styles.rowText, { color: "#FF3B30" }]}>Logout</Text>
              <MaterialCommunityIcons name="logout" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>

          <Text style={styles.bottomText}>
            Powered by Purple Wheels Foundation
          </Text>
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
    backgroundColor: "white",
    borderTopLeftRadius: moderateScale(30),
    borderTopRightRadius: moderateScale(30),
    marginTop: responsiveHeight(16),
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(40),
    justifyContent: "space-between",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E7E1E1",
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    marginBottom: moderateScale(15),
  },

  rowText: {
    fontSize: moderateScale(16),
    color: "#121212",
    fontWeight: "500",
  },

  bottomText: {
    textAlign: "center",
    color: "#929292",
    fontSize: moderateScale(11),
    fontFamily: "PlusJakartaSans-semiBold",
    marginBottom: moderateScale(40),
  },
});
