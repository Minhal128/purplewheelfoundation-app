import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation, useRoute } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { BASE_URL } from "../../config/api";

const CampainDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const campaignId =
    route.params && route.params.campaignId ? route.params.campaignId : null;

  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (campaignId) {
      fetchCampaignDetails();
    } else {
      setLoading(false);
    }
  }, [campaignId]);

  const fetchCampaignDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${BASE_URL}/charity/campaigns/${campaignId}`,
      );
      const data = await response.json();
      if (response.ok && data.data) {
        setCampaign(data.data);
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Campaign not found",
        });
      }
    } catch (error) {
      console.error("Error fetching campaign details:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to load details",
      });
    } finally {
      setLoading(false);
    }
  };

  const getProgressPercent = (raised, goal) => {
    if (!goal || goal === 0) return "0%";
    return Math.min(Math.round((raised / goal) * 100), 100) + "%";
  };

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
            source={require("../../assets/charitywelcome.png")}
            style={styles.topLogo}
          />
          <TouchableOpacity onPress={() => navigation.navigate("Admin")}>
            <Image
              source={require("../../assets/menu.png")}
              style={styles.iconSmall}
            />
          </TouchableOpacity>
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
              {campaign && campaign.title ? campaign.title : "Loading..."}
            </Text>
          </View>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>
              {campaign && campaign.status ? campaign.status : "Active"}
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#563073"
            style={{ marginTop: 50 }}
          />
        ) : campaign ? (
          <View>
            {/* SINGLE ACTIVE CARD */}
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
                      : require("../../assets/coverimg.png")
                  }
                  style={styles.activeCardImageSingle}
                />
                <View style={styles.topOverlay}>
                  <Text style={styles.overlayTitle}>{campaign.title}</Text>
                  <Text style={styles.overlayRight}>Detail</Text>
                </View>
                <View style={styles.cardInnerBox}>
                  <View style={styles.infoRow}>
                    <View>
                      <Text style={styles.smallHeading}>
                        {campaign.purpose || "Campaign"}
                      </Text>
                      <Text style={styles.subHeading}>Donations Goal</Text>
                      <Text style={styles.amount}>
                        $
                        {campaign && campaign.goalAmount
                          ? campaign.goalAmount.toLocaleString()
                          : "0"}
                      </Text>
                    </View>

                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={styles.smallHeadingRight}>
                        {campaign.status}
                      </Text>
                      <Text style={styles.subHeading}>Raised Donations</Text>
                      <Text style={styles.percent}>
                        {getProgressPercent(
                          campaign.raisedAmount,
                          campaign.goalAmount,
                        )}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.bottomBorder} />

                  <View
                    animation="bounceIn"
                    delay={800}
                    style={styles.actionRow}
                  >
                    <TouchableOpacity
                      style={styles.donateBtn}
                      onPress={() =>
                        navigation.navigate("DonationCheckout", {
                          campaignId: campaign._id,
                          campaign,
                        })
                      }
                    >
                      <Text style={styles.donateBtnText}>Donate</Text>
                    </TouchableOpacity>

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

            {/* GALLERY SECTION */}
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

            {/* DETAILS SECTION */}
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
                {campaign.description || "No additional details provided."}
              </Text>

              {/* FULL WIDTH BUTTON BELOW DETAILS */}
              <TouchableOpacity style={styles.fullWidthButton}>
                <Text style={styles.fullWidthButtonText}>
                  Buy Merch to Support
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default CampainDetailsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(45),
  },
  topLogo: { width: 110, height: 35, resizeMode: "contain" },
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
  actionButtonText: { color: "#121212", fontWeight: "400" },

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
    height: responsiveHeight(45),
    borderRadius: 18,
  },
  cardInnerBox: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 16,
  },
  bottomBorder: {
    height: 1,
    backgroundColor: "#ddd",
    marginTop: 10,
  },
  topOverlay: {
    position: "absolute",
    top: 10,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  overlayTitle: {
    color: "#fff",
    fontWeight: "700",
    fontSize: moderateScale(16),
  },
  overlayRight: {
    color: "#121212",
    fontWeight: "500",
    fontSize: moderateScale(11),
    borderColor: "#ddd",
    borderWidth: 1,
    paddingHorizontal: moderateScale(14),
    borderRadius: 10,
    backgroundColor: "#D9D9D9",
    paddingTop: moderateScale(2),
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  smallHeading: {
    color: "#121212",
    fontSize: moderateScale(16),
    fontWeight: "700",
    marginBottom: moderateScale(5),
  },
  smallHeadingRight: {
    color: "#121212",
    fontSize: moderateScale(14),
    fontWeight: "500",
    marginBottom: moderateScale(5),
  },
  subHeading: { color: "#121212", fontSize: 12 },
  amount: { color: "#059B00", fontWeight: "700", fontSize: 13 },
  percent: { color: "#FD0202", fontWeight: "700", fontSize: 14 },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  donateBtn: {
    backgroundColor: "#FF3D3D",
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(22),
    borderRadius: 10,
  },
  donateBtnText: { color: "#fff", fontWeight: "700" },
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
  galleryImage: {
    width: "100%",
    height: "100%",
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
