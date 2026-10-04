import React, {useEffect} from 'react';
import {View, Text, StyleSheet, Image, SafeAreaView, TouchableOpacity} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import {responsiveHeight} from 'react-native-responsive-dimensions';
import {moderateScale} from 'react-native-size-matters';

import centerImage from "../../assets/third.png";

export default function MPWelcomeScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace("MPBottomTabs");
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={{ position: 'absolute', top: moderateScale(20), left: moderateScale(20), zIndex: 10 }}>
          <Ionicons name="arrow-back" size={28} color="#301B69" />
        </TouchableOpacity>
        {/* CENTER LOGO */}
        <View
          style={styles.centerContent}
          animation="fadeInDown"
          delay={400}
          duration={1200}
        >
          <Image source={centerImage} style={styles.logoImage} />
        </View>

        {/* BOTTOM TEXT */}
        <View
          style={styles.bottomTextContainer}
          animation="fadeInUp"
          delay={600}
          duration={1300}
        >
          <Text style={styles.tagline}>Explore,Consume,Create</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centerContent: {
    position: "absolute",
    top: responsiveHeight(40),
    width: "100%",
    alignItems: "center",
  },
  logoImage: {
    width: moderateScale(310),
    height: moderateScale(100),
    resizeMode: "contain",
  },
  bottomTextContainer: {
    position: "absolute",
    bottom: responsiveHeight(43),
    width: "100%",
    alignItems: "center",
  },
  tagline: {
    color: "#301B69",
    fontSize: moderateScale(18),
    fontStyle: "italic",
    textAlign: "center",
    paddingHorizontal: moderateScale(20),
    fontWeight: "600",
  },
});
