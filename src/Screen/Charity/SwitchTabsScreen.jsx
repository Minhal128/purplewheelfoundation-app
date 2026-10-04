import React, { useLayoutEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  SafeAreaView,
  ScrollView,
} from "react-native";
import * as Animatable from "react-native-animatable";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import LogoSvg from "../../../assets/Logos/logo.svg";

export default function SwitchTabsScreen({ navigation }) {
  useLayoutEffect(() => {
    const parent = navigation.getParent();
    parent?.setOptions({
      tabBarStyle: { display: "none" },
    });

    return () => {
      parent?.setOptions({
        tabBarStyle: {
          height: responsiveHeight(12),
          backgroundColor: "#121212",
          borderTopWidth: 0,
          elevation: 5,
          paddingTop: moderateScale(20),
          paddingHorizontal: moderateScale(10),
        },
      });
    };
  }, [navigation]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ImageBackground
        source={require("../../assets/cover.png")}
        style={styles.bg}
        resizeMode="cover"
      >
        {/* BACK BUTTON */}
        <View style={styles.backBtnContainer}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={moderateScale(18)} color="#000" />
          </TouchableOpacity>
        </View>

        {/* TOP LOGO */}
        <View style={styles.centerImageContainer}>
          <Image
            source={require("../../assets/center.png")}
            style={styles.centerImage}
            resizeMode="contain"
          />
        </View>

        {/* CARD */}
        <View animation="slideInUp" duration={900} style={styles.card}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.title}>
              Choose Your Journey Entertainment or Purpose
            </Text>

            <View style={{ marginTop: moderateScale(20) }}>
              {/* CARD 1 */}
              <TouchableOpacity style={styles.bgCardContainer}>
                <View animation="fadeInUp" duration={800}>
                  <ImageBackground
                    source={require("../../assets/splashfirst.png")}
                    style={styles.bgCard}
                    imageStyle={styles.fullImage}
                  >
                    <LinearGradient
                      colors={[
                        "rgba(0,0,0,0)",
                        "rgba(0,0,0,0.15)",
                        "rgba(0,0,0,0.45)",
                      ]}
                      style={styles.gradientOverlay}
                    />

                    <Image
                      animation="fadeInDown"
                      duration={700}
                      source={require("../../assets/first.png")}
                      style={styles.topSmallImage}
                    />

                    <View style={styles.cardContent}>
                      <Text style={styles.cardTitle}>
                        Ready for fun?{"\n"}Music that hits right
                      </Text>

                      <View animation="bounceIn" duration={800}>
                        <TouchableOpacity
                          style={[
                            styles.smallBtn,
                            { backgroundColor: "#FD0202" },
                          ]}
                          onPress={() =>
                            navigation.navigate("EnterTainmentWelcome")
                          }
                        >
                          <Text style={styles.smallBtnText}>
                            Enter Entertainment
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>

              {/* CARD 2 */}
              <TouchableOpacity style={styles.bgCardContainer}>
                <View animation="fadeInUp" duration={950}>
                  <ImageBackground
                    source={require("../../assets/splashthird.png")}
                    style={styles.bgCard}
                    imageStyle={styles.fullImage}
                  >
                    <LinearGradient
                      colors={[
                        "rgba(0,0,0,0)",
                        "rgba(0,0,0,0.20)",
                        "rgba(0,0,0,0.50)",
                      ]}
                      style={styles.gradientOverlay}
                    />

                    <View
                      animation="fadeInDown"
                      duration={700}
                      style={styles.topSmallImageThird}
                    >
                      <LogoSvg width="100%" height="100%" />
                    </View>

                    <View style={styles.cardContent}>
                      <Text style={styles.cardTitle}>
                        Check out the{"\n"}Content from around the world
                      </Text>

                      <View animation="bounceIn" duration={800}>
                        <TouchableOpacity
                          style={[
                            styles.smallBtn,
                            { backgroundColor: "#563073" },
                          ]}
                          onPress={() => navigation.navigate("MPWelcome")}
                        >
                          <Text style={styles.smallBtnText}>
                            Enter Blogs & Content
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>
            </View>

            <Text style={styles.helperText}>
              Powered by Purple Wheels Foundation
            </Text>
          </ScrollView>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },

  backBtnContainer: {
    position: "absolute",
    top: responsiveHeight(6.5),
    left: responsiveWidth(5),
    zIndex: 10,
  },
  backBtn: {
    backgroundColor: "white",
    padding: moderateScale(10),
    borderRadius: moderateScale(50),
    elevation: 4,
  },

  centerImageContainer: {
    position: "absolute",
    top: responsiveHeight(20),
    width: "100%",
    alignItems: "center",
  },

  centerImage: {
    width: responsiveWidth(75),
    height: responsiveHeight(8),
  },

  card: {
    flex: 1,
    backgroundColor: "white",
    borderTopLeftRadius: moderateScale(30),
    borderTopRightRadius: moderateScale(30),
    marginTop: responsiveHeight(37),
    paddingHorizontal: moderateScale(18),
    paddingTop: moderateScale(20),
  },

  scrollContent: {
    paddingBottom: moderateScale(20),
  },

  title: {
    fontSize: moderateScale(24),
    fontFamily: "PlusJakartaSans-Bold",
    color: "#000",
  },

  bgCardContainer: {
    marginBottom: moderateScale(16),
  },

  bgCard: {
    height: responsiveHeight(20),
    borderRadius: moderateScale(25),
    overflow: "hidden",
  },

  fullImage: {
    borderRadius: moderateScale(16),
  },

  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
  },

  topSmallImage: {
    position: "absolute",
    top: moderateScale(12),
    left: moderateScale(14),
    width: responsiveWidth(25),
    height: responsiveHeight(5),
    resizeMode: "contain",
  },

  topSmallImageThird: {
    position: "absolute",
    top: moderateScale(12),
    left: moderateScale(14),
    width: responsiveWidth(22),
    height: responsiveHeight(4.5),
  },

  cardContent: {
    position: "absolute",
    bottom: moderateScale(16),
    left: moderateScale(16),
  },

  cardTitle: {
    color: "white",
    fontSize: moderateScale(16),
    fontFamily: "PlusJakartaSans-Bold",
    marginBottom: moderateScale(10),
  },

  smallBtn: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(10),
    alignSelf: "flex-start",
  },

  smallBtnText: {
    color: "white",
    fontSize: moderateScale(13.5),
    fontWeight: "700",
  },

  helperText: {
    textAlign: "center",
    marginBottom: moderateScale(30),
    color: "#929292",
    fontSize: moderateScale(11),
    fontFamily: "PlusJakartaSans-semiBold",
  },
});
