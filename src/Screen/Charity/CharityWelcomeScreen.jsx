import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import {responsiveHeight} from 'react-native-responsive-dimensions';
import {moderateScale} from 'react-native-size-matters';

import coverImage from "../../assets/cover.png";
import centerImage from "../../assets/charitywelcome.png";

export default function CharityWelcomeScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace("CharityBottomTabs");
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        <ImageBackground
          source={coverImage}
          style={styles.container}
          resizeMode="cover">
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={{ position: 'absolute', top: moderateScale(20), left: moderateScale(20), zIndex: 10 }}>
            <Ionicons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <View
            style={styles.centerContent}
            animation="fadeInDown"
            delay={400}
            duration={1200}
          >
            <Image source={centerImage} style={styles.logoImage} />
          </View>

          <View
            style={styles.bottomTextContainer}
            animation="fadeInUp"
            delay={600}
            duration={1300}
          >
            <Text style={styles.tagline}>
              Donate, support causes, and see your community grow.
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
    bottom: responsiveHeight(47),
    width: "100%",
    alignItems: "center",
  },
  tagline: {
    color: "#FFFFFF",
    fontSize: moderateScale(24),
    fontStyle: "italic",
    textAlign: "center",
    paddingHorizontal: moderateScale(20),
    fontWeight: "600",
  },
});
