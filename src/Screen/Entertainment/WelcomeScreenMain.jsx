import React, { useEffect } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { useNavigation } from "@react-navigation/native";

const WelcomeScreenMain = () => {
  const navigation = useNavigation();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.navigate("EntertainmentBottomTabs");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{
          position: "absolute",
          top: moderateScale(40),
          left: moderateScale(20),
          zIndex: 10,
        }}
      >
        <Ionicons name="arrow-back" size={28} color="#000" />
      </TouchableOpacity>
      <Image
        animation="fadeInDown"
        duration={1200}
        delay={300}
        source={require("../../assets/enter.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text
        animation="fadeInUp"
        duration={1200}
        delay={600}
        style={styles.description}
      >
        Enjoy Podcasts, Music, and Live Shows.{"\n"}
        Discover creators and experiences you'll love.
      </Text>
    </View>
  );
};

export default WelcomeScreenMain;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: responsiveWidth(5),
  },

  logo: {
    width: responsiveWidth(70),
    height: responsiveHeight(12),
    resizeMode: "contain",
  },

  description: {
    marginTop: moderateScale(12),
    fontSize: moderateScale(13),
    color: "red",
    textAlign: "center",
    lineHeight: moderateScale(20),
    fontFamily: "PlusJakartaSans-SemiBold",
  },
});
