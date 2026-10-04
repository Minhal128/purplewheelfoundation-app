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

const StoryDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const campaign =
    route.params && route.params.campaign ? route.params.campaign : {};

  const galleryImages = [
    require("../../assets/one.png"),
    require("../../assets/two.png"),
    require("../../assets/three.png"),
    require("../../assets/four.png"),
  ];

  const stageImages = [
    require("../../assets/one.png"),
    require("../../assets/two.png"),
  ];

  const testimonials = [
    {
      text: "Great work being done by the foundation. Truly impactful!",
      name: "Charlotte",
    },
    {
      text: "Amazing results, very inspiring.",
      name: "David",
    },
    {
      text: "We love your contribution towards society.",
      name: "Emma",
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TOP BAR */}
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
              {campaign.title || "Campaign Story"}
            </Text>
          </View>
        </View>

        {/* MAIN CARD */}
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
                campaign.thumbnailUrl
                  ? { uri: campaign.thumbnailUrl }
                  : require("../../assets/edu.png")
              }
              style={styles.activeCardImageSingle}
            />

            <View style={styles.cardInnerBox}>
              <View style={styles.infoRow}>
                <View>
                  <Text style={styles.smallHeading}>
                    {campaign.purpose || "Campaign"}
                  </Text>
                  <Text style={styles.amount}>
                    $
                    {campaign && campaign.raisedAmount
                      ? campaign.raisedAmount.toLocaleString()
                      : "0"}{" "}
                    raised of $
                    {campaign && campaign.goalAmount
                      ? campaign.goalAmount.toLocaleString()
                      : "0"}
                  </Text>
                </View>
              </View>

              <View animation="bounceIn" delay={800} style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.volunteerBtn}
                  onPress={() =>
                    navigation.navigate("VolunterApp", {
                      campaignId: campaign._id,
                    })
                  }
                >
                  <Text style={styles.volunteerBtnText}>Volunteer</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.shareBtn}>
                  <Text style={styles.shareBtnText}>Share</Text>
                </TouchableOpacity>
              </View>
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

        <View
          animation="fadeInLeft"
          delay={400}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Current Stage</Text>
          <View style={styles.line} />
        </View>

        <View style={styles.stageRow}>
          {stageImages.map((img, index) => (
            <View
              key={index}
              animation="fadeInUp"
              delay={300 + index * 200}
              duration={800}
              style={styles.stageCard}
            >
              <Image source={img} style={styles.stageImage} />
            </View>
          ))}
        </View>

        {/* TESTIMONIALS SECTION */}
        <View
          animation="fadeInLeft"
          delay={400}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Testimonials</Text>
          <View style={styles.line} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.testimonialScroll}
        >
          {testimonials.map((item, index) => (
            <View
              key={index}
              animation="fadeInRight"
              delay={300 + index * 200}
              duration={800}
              style={styles.testimonialBox}
            >
              <Text style={styles.testimonialText}>{item.text}</Text>
              <Text style={styles.personName}>• {item.name}</Text>
            </View>
          ))}
        </ScrollView>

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
            {campaign.description ||
              "No additional details are available for this campaign's story."}
          </Text>

          <TouchableOpacity style={styles.fullWidthButton}>
            <Text style={styles.fullWidthButtonText}>Buy Merch to Support</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default StoryDetailsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  /* TOP BAR */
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
    marginRight: 16,
    borderRadius: 18,
    overflow: "hidden",
  },
  activeCardImageSingle: {
    width: "100%",
    height: responsiveHeight(35),
    borderRadius: 18,
    borderColor: "#563073",
    borderWidth: 2,
  },
  cardInnerBox: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: "#fff",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderColor: "#563073",
    borderWidth: 2,
  },

  infoRow: { flexDirection: "row", justifyContent: "space-between" },
  smallHeading: {
    color: "#121212",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
  amount: { color: "#121212", fontWeight: "700", fontSize: 13 },

  actionRow: { flexDirection: "row", marginTop: 5, gap: 10 },
  volunteerBtn: {
    backgroundColor: "#563073",
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(22),
    borderRadius: 10,
  },
  volunteerBtnText: { color: "#fff", fontWeight: "700" },
  shareBtn: {
    borderColor: "#59307A",
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(22),
    borderRadius: 10,
    borderWidth: 1,
  },
  shareBtnText: { color: "#563073", fontWeight: "700" },

  galleryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(10),
  },
  galleryCard: {
    height: responsiveHeight(15),
    marginBottom: 10,
    overflow: "hidden",
  },
  galleryImage: { width: "100%", height: "100%" },

  stageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginBottom: moderateScale(10),
  },
  stageCard: {
    width: responsiveWidth(45),
    height: responsiveHeight(15),
    overflow: "hidden",
  },
  stageImage: { width: "100%", height: "100%" },

  testimonialScroll: {
    paddingLeft: responsiveWidth(4),
    paddingVertical: 10,
    paddingRight: responsiveWidth(2),
  },
  testimonialBox: {
    width: responsiveWidth(70),
    padding: moderateScale(15),
    marginRight: moderateScale(15),
    backgroundColor: "#fff",
    borderRadius: 12,
    borderColor: "#563073",
    borderWidth: 1,
  },
  testimonialText: { fontSize: moderateScale(12), color: "#444" },
  personName: {
    marginTop: 5,
    color: "#000",
    fontSize: moderateScale(12),
    fontWeight: "700",
  },

  detailsSection: {
    marginTop: 8,
    paddingHorizontal: responsiveWidth(4),
  },
  detailsText: {
    fontSize: moderateScale(12),
    color: "#121212",
    lineHeight: moderateScale(18),
    marginBottom: moderateScale(15),
  },
  fullWidthButton: {
    backgroundColor: "#FF3D3D",
    width: "100%",
    paddingVertical: moderateScale(12),
    borderRadius: 20,
    alignItems: "center",
    marginTop: moderateScale(20),
  },
  fullWidthButtonText: {
    color: "#fff",
    fontSize: moderateScale(14),
    fontWeight: "700",
  },
});
