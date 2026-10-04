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

export default function OnboardingFirstScreen({ navigation }) {
  const centerImageAnim = useRef(new Animated.Value(0)).current;
  const textAnim = useRef(new Animated.Value(0)).current;
  const dotsAnim = useRef(new Animated.Value(0)).current;
  const buttonsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.timing(centerImageAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(textAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(dotsAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(buttonsAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../assets/cover.png")}
        style={styles.container}
        resizeMode="cover"
      >
        <View style={styles.overlayImageContainer}>
          <Image
            source={require("../assets/centerlogo.png")}
            style={styles.overlayImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.centerImageContainer}>
          <Image
            source={require("../assets/onboardingfirst.png")}
            style={styles.centerImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>Welcome to Purple Wheels</Text>

          <Text style={styles.subtitle}>
            One place for joy, music, and giving back to the world.
          </Text>

          <View style={styles.indicatorContainer}>
            <View style={styles.activeDot} />
            <View style={styles.inactiveDot} />
            <View style={styles.inactiveDot} />
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={() => navigation.navigate("Signin")}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nextButton}
              onPress={() => navigation.navigate("OnboardindSecond")}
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

  overlayImageContainer: {
    position: "absolute",
    top: responsiveHeight(28),
    width: "100%",
    alignItems: "center",
    zIndex: 1,
  },
  overlayImage: {
    width: responsiveWidth(80),
    height: responsiveHeight(18),
    resizeMode: "contain",
  },

  centerImageContainer: {
    position: "absolute",
    top: responsiveHeight(15),
    width: "100%",
    alignItems: "center",
  },

  centerImage: {
    width: responsiveWidth(95),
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
