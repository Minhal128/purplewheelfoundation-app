import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  TouchableOpacity,
  SafeAreaView,
  Animated,
} from "react-native";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";

export default function OnboardingThirdScreen({ navigation }) {
  const centerImageAnim = useRef(new Animated.Value(0)).current;
  const textAnim = useRef(new Animated.Value(0)).current;
  const dotsAnim = useRef(new Animated.Value(0)).current;
  const buttonsAnim = useRef(new Animated.Value(0)).current;

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../assets/cover.png")}
        style={styles.container}
        resizeMode="cover"
      >
        <View style={styles.centerImageContainer}>
          <Image
            source={require("../assets/onboardinglast.png")}
            style={styles.centerImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>Impact in Every Play</Text>

          <Text style={styles.subtitle}>
            Turn entertainment into impact. Donate, support causes, and see your
            community grow.
          </Text>

          <View style={styles.indicatorContainer}>
            <View style={styles.inactiveDot} />
            <View style={styles.inactiveDot} />
            <View style={styles.activeDot} />
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={() => navigation.navigate("Signin")}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nextButton}
              onPress={() => navigation.navigate("Signin")}
            >
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  centerImageContainer: {
    position: "absolute",
    top: responsiveHeight(15),
    width: "100%",
    alignItems: "center",
  },
  centerImage: {
    width: responsiveWidth(200),
    height: responsiveHeight(42),
    resizeMode: "contain",
  },

  textContainer: {
    position: "absolute",
    bottom: responsiveHeight(5),
    width: "100%",
    paddingHorizontal: moderateScale(24),
  },
  title: {
    color: "#FFFFFF",
    fontSize: moderateScale(26),
    marginBottom: moderateScale(8),
    fontFamily: "PlusJakartaSans-SemiBold",
  },
  subtitle: {
    color: "#A5A5A5",
    fontSize: moderateScale(14),
    marginBottom: moderateScale(20),
    fontFamily: "PlusJakartaSans-Regular",
  },

  indicatorContainer: {
    flexDirection: "row",
    alignSelf: "center",
    marginBottom: moderateScale(28),
  },
  activeDot: {
    width: moderateScale(20),
    height: moderateScale(6),
    backgroundColor: "#fff",
    borderRadius: moderateScale(4),
    marginHorizontal: moderateScale(6),
  },
  inactiveDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    backgroundColor: "#A5A5A5",
    borderRadius: moderateScale(3),
    marginHorizontal: moderateScale(6),
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: moderateScale(10),
  },
  skipText: {
    color: "#FFFFFF",
    fontSize: moderateScale(16),
    fontFamily: "PlusJakartaSans-Bold",
  },
  nextButton: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: moderateScale(26),
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(12),
  },
  nextButtonText: {
    fontSize: moderateScale(16),
    color: "#000",
    fontWeight: "700",
  },
});
