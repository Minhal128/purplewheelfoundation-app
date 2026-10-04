import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import * as Animatable from "react-native-animatable";
import { useNavigation } from "@react-navigation/native";

const SponsersScreen = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TOPBAR */}
        <View animation="fadeInDown" duration={800} style={styles.topBar}>
          <Image
            source={require("../../assets/charitywelcome.png")}
            style={styles.topLogo}
          />
          <View style={styles.rightIcons}>
            <TouchableOpacity onPress={() => navigation.navigate('Notification')}>
              <Image
                source={require("../../assets/not.png")}
                style={styles.notificationImage}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate("AccountSettings")}
            >
              <Image
                source={require("../../assets/profileicon.png")}
                style={styles.profileImage}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate("Admin")}>
              <Image
                source={require("../../assets/menu.png")}
                style={styles.iconSmall}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* HEADER */}
        <View
          animation="fadeIn"
          delay={200}
          duration={800}
          style={styles.textRow}
        >
          <View style={styles.backWithText}>
            <Text style={styles.screenTitle}>Our Honorable Sponsors</Text>
          </View>
        </View>

        {/* IMAGE SECTION */}
        <View style={styles.sponsorBox}>
          <Image
            source={require("../../assets/sponser.png")}
            style={styles.centerImage}
          />
        </View>

        {/* DETAILS */}
        <View
          animation="fadeInLeft"
          delay={500}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Thank You for Your Support</Text>
        </View>

        <View style={styles.detailsSection}>
          <Text style={styles.detailsText}>
            Our mission is made possible through the generous support of our
            partners. Together, we are creating a world where every individual
            has the opportunity to thrive. Thank you for being a part of the
            Purple Wheel community.
          </Text>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default SponsersScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(45),
  },
  topLogo: { width: 110, height: 35, resizeMode: "contain" },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(14),
  },
  notificationImage: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    resizeMode: "contain",
    marginTop: moderateScale(10),
  },
  profileImage: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: moderateScale(50),
    resizeMode: "contain",
    marginTop: moderateScale(10),
  },
  iconSmall: {
    width: moderateScale(20),
    height: moderateScale(20),
    resizeMode: "contain",
    marginTop: moderateScale(10),
  },

  textRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    paddingHorizontal: responsiveWidth(4),
  },
  backWithText: { flexDirection: "row", alignItems: "center" },
  screenTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#121212",
  },

  sponsorBox: {
    width: responsiveWidth(92),
    alignSelf: "center",
    backgroundColor: "#EDEDED",
    borderRadius: 18,
    marginTop: 25,
    paddingVertical: moderateScale(20),
    justifyContent: "center",
    alignItems: "center",
  },
  centerImage: {
    width: responsiveWidth(70),
    height: responsiveHeight(28),
    resizeMode: "contain",
    borderRadius: 15,
  },

  sectionRow: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(25),
    marginBottom: moderateScale(8),
  },
  sectionTitle: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#121212",
    textAlign: "center",
    marginTop: moderateScale(20),
  },

  detailsSection: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: 5,
  },
  detailsText: {
    fontSize: moderateScale(13),
    color: "#121212",
    lineHeight: moderateScale(20),
    textAlign: "center",
  },
});
