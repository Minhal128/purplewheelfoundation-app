import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  SafeAreaView,
  Animated,
} from "react-native";
import { responsiveHeight } from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";

import coverImage from "../assets/cover.png";
import centerImage from "../assets/center.png";

export default function WelcomeScreen({ navigation }) {
  const logoAnim = useRef(new Animated.Value(0)).current;
  const taglineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.timing(logoAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(taglineAnim, {
        toValue: 1,
        duration: 1300,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace("OnboardingFirst");
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        <ImageBackground
          source={coverImage}
          style={styles.container}
          resizeMode="cover"
        >
          <View style={styles.centerContent}>
            <Image source={centerImage} style={styles.logoImage} />
          </View>

          <View style={styles.bottomTextContainer}>
            <Text style={styles.tagline}>
              ' Where Entertainment{"\n"}meets Purpose '
            </Text>
          </View>
        </ImageBackground>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    position: "absolute",
    top: responsiveHeight(35),
    width: "100%",
    alignItems: "center",
  },
  logoImage: {
    width: moderateScale(310),
    height: moderateScale(80),
    resizeMode: "contain",
  },
  bottomTextContainer: {
    position: "absolute",
    bottom: responsiveHeight(10),
    width: "100%",
    alignItems: "center",
  },
  tagline: {
    color: "#FFFFFF",
    fontSize: moderateScale(30),
    fontStyle: "italic",
    textAlign: "center",
  },
});
