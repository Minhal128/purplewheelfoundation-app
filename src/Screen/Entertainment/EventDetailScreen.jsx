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
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation, useRoute } from "@react-navigation/native";

const EventDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const event = route.params && route.params.event ? route.params.event : {};

  const galleryImages = [
    require("../../assets/one.png"),
    require("../../assets/two.png"),
    require("../../assets/three.png"),
    require("../../assets/four.png"),
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TOP BAR */}
        <View animation="fadeInDown" duration={800} style={styles.topBar}>
          <Image
            source={require("../../assets/first.png")}
            style={styles.logo}
          />
          <View style={styles.rightIcons}>
            <Image
              source={require("../../assets/not.png")}
              style={styles.notificationImage}
            />
            <Image
              source={require("../../assets/profileicon.png")}
              style={styles.profileImage}
            />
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
            <TouchableOpacity
              style={styles.optionIconBox}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="chevron-back" size={18} color="#563073" />
            </TouchableOpacity>
            <Text style={styles.screenTitle}>
              {event.title || "Event Details"}
            </Text>
          </View>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>
              {event.status || "Active"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ACTIVE CARD */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: responsiveWidth(4),
            marginTop: 20,
          }}
        >
          <View
            animation="fadeInRight"
            delay={600}
            duration={800}
            style={styles.activeCardSingle}
          >
            <Image
              source={
                event.imageUrl
                  ? { uri: event.imageUrl }
                  : require("../../assets/coverimg.png")
              }
              style={styles.activeCardImageSingle}
            />

            <View style={styles.cardInnerBox}>
              <TouchableOpacity style={styles.remindBtn}>
                <Text style={styles.remindText}>Remind me</Text>
                <Ionicons
                  name="notifications-outline"
                  size={16}
                  color="#fff"
                  style={{ marginLeft: 6 }}
                />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* GALLERY */}
        <View
          animation="fadeInLeft"
          delay={500}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Gallery</Text>
          <View style={styles.line} />
        </View>

        <View style={styles.galleryContainer}>
          {galleryImages.map((img, index) => (
            <View
              key={index}
              animation="fadeInUp"
              delay={200 + index * 200}
              duration={800}
              style={[
                styles.galleryCard,
                index === 0 || index === 3
                  ? { width: responsiveWidth(48) }
                  : { width: responsiveWidth(42) },
              ]}
            >
              <Image source={img} style={styles.galleryImage} />
            </View>
          ))}
        </View>

        {/* DETAILS */}
        <View
          animation="fadeInLeft"
          delay={500}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Details</Text>
          <View style={styles.line} />
        </View>

        <View style={styles.detailsSection}>
          <Text style={styles.detailsText}>
            {event.description ||
              "No additional details provided for this event."}
          </Text>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default EventDetailsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(45),
  },

  logo: {
    width: responsiveWidth(29),
    height: responsiveHeight(6),
    resizeMode: "contain",
  },

  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(14),
  },

  notificationImage: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    resizeMode: "contain",
  },

  profileImage: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: moderateScale(50),
    resizeMode: "contain",
  },

  textRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    paddingHorizontal: responsiveWidth(4),
    justifyContent: "space-between",
  },

  backWithText: {
    flexDirection: "row",
    alignItems: "center",
  },

  optionIconBox: {
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderColor: "#D9D9D9",
    borderWidth: 1,
    padding: 8,
  },

  screenTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#121212",
  },

  actionButton: {
    backgroundColor: "#26C40D",
    paddingVertical: moderateScale(3),
    paddingHorizontal: moderateScale(16),
    borderRadius: 20,
  },

  actionButtonText: {
    color: "#121212",
  },

  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(20),
    marginBottom: moderateScale(8),
  },

  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#59307A",
  },

  line: {
    height: 1.5,
    backgroundColor: "#59307A",
    flex: 1,
    marginLeft: 10,
    opacity: 0.5,
  },

  activeCardSingle: {
    width: responsiveWidth(92),
    borderRadius: 18,
    overflow: "hidden",
  },

  activeCardImageSingle: {
    width: "100%",
    height: responsiveHeight(45),
  },

  cardInnerBox: {
    position: "absolute",
    bottom: 15,
    right: 15,
  },

  remindBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#602B84",
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(16),
    borderRadius: 20,
  },

  remindText: {
    color: "#fff",
    fontWeight: "700",
  },

  galleryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
  },

  galleryCard: {
    height: responsiveHeight(15),
    marginBottom: 10,
  },

  galleryImage: {
    width: "100%",
    height: "100%",
  },

  detailsSection: {
    paddingHorizontal: responsiveWidth(4),
  },

  detailsText: {
    fontSize: moderateScale(12),
    color: "#121212",
    lineHeight: moderateScale(18),
  },
});
