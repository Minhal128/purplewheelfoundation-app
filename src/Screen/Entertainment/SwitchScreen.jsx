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
} from 'react-native-responsive-dimensions';
import LogoPng from '../../../assets/Logos/Group 82.png';

export default function SwitchScreen({ navigation }) {
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
      tabBarStyle: { display: "none" },
    });

    return () => {
      navigation.setOptions({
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
              {/* ---------- CARD 2 ---------- */}
              <TouchableOpacity style={styles.bgCardContainer}>
                <View animation="fadeInUp" duration={900} delay={50}>
                  <ImageBackground
                    source={require("../../assets/splashsecond.png")}
                    style={styles.bgCard}
                    imageStyle={styles.fullImage}
                  >
                    <LinearGradient
                      colors={[
                        "rgba(0,0,0,0)",
                        "rgba(0,0,0,0.15)",
                        "rgba(0,0,0,0.45)",
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={styles.gradientOverlay}
                    />

                    <Image
                      animation="fadeInDown"
                      duration={700}
                      source={require("../../assets/second.png")}
                      style={styles.topSmallImageSecond}
                    />

                    <View style={styles.cardContent}>
                      <Text
                        animation="fadeIn"
                        duration={700}
                        style={styles.cardTitle}
                      >
                        Donate & Build{"\n"}Someone's Life
                      </Text>

                      <View animation="bounceIn" duration={800}>
                        <TouchableOpacity
                          style={[
                            styles.smallBtn,
                            { backgroundColor: "#563073" },
                          ]}
                          onPress={() => navigation.navigate('CharityWelcome')}>
                          <Text style={styles.smallBtnText}>Enter Everything Everything</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>

              {/* ---------- CARD 3 ---------- */}
              <TouchableOpacity style={styles.bgCardContainer}>
                <View animation="fadeInUp" duration={950} delay={100}>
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
                      start={{ x: 1, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={styles.gradientOverlay}
                    />

                    <View
                      animation="fadeInDown"
                      duration={700}
                      style={styles.topSmallImageThird}>
                      <Image source={LogoPng} style={{ width: '100%', height: '100%', resizeMode: 'contain' }} />
                    </View>

                    <View style={styles.cardContent}>
                      <Text
                        animation="fadeIn"
                        duration={700}
                        style={styles.cardTitle}
                      >
                        Check out the{"\n"}Content from around the world
                      </Text>

                      <View animation="bounceIn" duration={800}>
                        <TouchableOpacity
                          style={[
                            styles.smallBtn,
                            { backgroundColor: "#1114CC" },
                          ]}
                          onPress={() => navigation.navigate("MPWelcome")}
                        >
                          <Text style={styles.smallBtnText}>
                            Enter Ether Blog & Content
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
    justifyContent: "center",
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
    maxHeight: responsiveHeight(70),
    minHeight: responsiveHeight(60),
    paddingHorizontal: moderateScale(18),
    paddingTop: moderateScale(20),
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(20),
  },

  title: {
    fontSize: moderateScale(24),
    color: "#000",
    fontFamily: "PlusJakartaSans-Bold",
  },

  bgCardContainer: {
    width: "100%",
    marginBottom: moderateScale(16),
  },

  bgCard: {
    width: "100%",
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

  topSmallImageSecond: {
    position: "absolute",
    top: moderateScale(16),
    left: moderateScale(14),
    width: responsiveWidth(40),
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
