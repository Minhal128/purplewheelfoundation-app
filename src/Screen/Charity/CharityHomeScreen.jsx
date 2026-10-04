import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { BASE_URL } from "../../config/api";

const CharityHomeScreen = () => {
  const navigation = useNavigation();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, [activeCategory]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      let url = `${BASE_URL}/charity/campaigns`;
      if (activeCategory !== "All" && activeCategory !== "Events") {
        url += `?status=${activeCategory.toLowerCase()}`;
      }
      const response = await fetch(url);
      const data = await response.json();
      if (response.ok && data.data) {
        setCampaigns(data.data);
      }
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to load campaigns",
      });
    } finally {
      setLoading(false);
    }

    try {
      setLoadingEvents(true);
      const evRes = await fetch(`${BASE_URL}/charity/events`);
      const evData = await evRes.json();
      if (evRes.ok && evData.data) {
        setEvents(evData.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEvents(false);
    }
  };

  const activeCampaigns = campaigns.filter((c) => c.status === "active");
  const recentCampaigns = campaigns.slice(0, 5);

  const getProgressPercent = (raised, goal) => {
    if (!goal || goal === 0) return "0%";
    return Math.min(Math.round((raised / goal) * 100), 100) + "%";
  };
  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TOP BAR */}
        <View
          animation="fadeInDown"
          duration={800}
          style={styles.topBar}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: moderateScale(10) }}>
              <Ionicons name="arrow-back" size={24} color="#563073" />
            </TouchableOpacity>
          <Image
            source={require("../../assets/charitywelcome.png")}
            style={styles.topLogo}
          />
        </View>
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
            <TouchableOpacity
              onPress={() =>
                Toast.show({
                  type: "info",
                  text1: "Admin Access Required",
                  text2: "Please use the web panel to manage campaigns.",
                })
              }
            >
              <Image
                source={require("../../assets/menu.png")}
                style={styles.iconSmall}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* SEARCH BAR */}
        <View
          animation="fadeIn"
          delay={200}
          duration={800}
          style={styles.searchRow}
        >
          <TouchableOpacity
            style={styles.searchBox}
            onPress={() => navigation.navigate("Searchbar")}
          >
            <TextInput
              placeholder="Search..."
              placeholderTextColor="#777"
              style={styles.searchInput}
            />
            <Ionicons name="search" size={20} color="#563073" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionIconBox}
            onPress={() => {
              Toast.show({
                type: "info",
                text1: "Admin Access Required",
                text2: "Please use the web panel to manage options.",
              });
            }}
          >
            <Ionicons name="options" size={24} color="#563073" />
          </TouchableOpacity>
        </View>

        {/* QUICK LINKS */}
        <View style={styles.quickLinksContainer}>
          <TouchableOpacity
            style={styles.quickLinkBtn}
            onPress={() => navigation.navigate("EnterTainmentWelcome")}
          >
            <Ionicons
              name="musical-notes"
              size={moderateScale(16)}
              color="#fff"
            />
            <Text style={styles.quickLinkText}>Entertainment</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLinkBtnAlt}
            onPress={() => navigation.navigate("MPWelcome")}
          >
            <Ionicons name="newspaper" size={moderateScale(16)} color="#fff" />
            <Text style={styles.quickLinkText}>Blog/Post</Text>
          </TouchableOpacity>
        </View>

        {/* FILTER TABS */}
        <View
          animation="fadeIn"
          delay={400}
          duration={800}
          style={styles.tabsRow}
        >
          <TouchableOpacity
            style={[
              styles.inactiveTab,
              activeCategory === "Active" && { backgroundColor: "#59307A" },
            ]}
            onPress={() => setActiveCategory("Active")}
          >
            <Text
              style={[
                styles.inactiveTabText,
                activeCategory === "Active" && { color: "#fff" },
              ]}
            >
              Active Camp.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.inactiveTab,
              activeCategory === "All" && { backgroundColor: "#59307A" },
            ]}
            onPress={() => setActiveCategory("All")}
          >
            <Text
              style={[
                styles.inactiveTabText,
                activeCategory === "All" && { color: "#fff" },
              ]}
            >
              Recent Camp.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.inactiveTab,
              activeCategory === "Events" && { backgroundColor: "#59307A" },
            ]}
            onPress={() => setActiveCategory("Events")}
          >
            <Text
              style={[
                styles.inactiveTabText,
                activeCategory === "Events" && { color: "#fff" },
              ]}
            >
              Events
            </Text>
          </TouchableOpacity>
        </View>

        {/* ACTIVE CAMPAIGNS */}
        <View
          animation="fadeInLeft"
          delay={500}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Active Campaigns</Text>
          <View style={styles.line} />
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#563073"
            style={{ marginTop: 20 }}
          />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ paddingLeft: responsiveWidth(4), marginTop: 10 }}
          >
            {activeCampaigns.length === 0 ? (
              <View
                style={{ marginTop: 20, alignItems: "center", width: "90%" }}
              >
                <Text
                  style={{ fontSize: 14, color: "#777", textAlign: "center" }}
                >
                  No admin had upload anything
                </Text>
              </View>
            ) : (
              activeCampaigns.map((campaign, index) => (
                <View
                  key={campaign._id || index}
                  animation="fadeInRight"
                  delay={600 + index * 200}
                  duration={800}
                  style={styles.activeCard}
                >
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate("CampainDetails", {
                        campaignId: campaign._id,
                      })
                    }
                  >
                    <Image
                      source={
                        campaign.thumbnailUrl
                          ? { uri: campaign.thumbnailUrl }
                          : require("../../assets/coverimg.png")
                      }
                      style={styles.activeCardImage}
                    />
                  </TouchableOpacity>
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
                          ${campaign.goalAmount?.toLocaleString() || "0"}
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
              ))
            )}
          </ScrollView>
        )}

        {/* RECENT CAMPAIGNS */}
        <View
          animation="fadeInLeft"
          delay={500}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Recent Campaigns</Text>
          <View style={styles.line} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ paddingLeft: responsiveWidth(4), marginTop: 10 }}
        >
          {recentCampaigns.length === 0 ? (
            <View style={{ marginTop: 20, alignItems: "center", width: "90%" }}>
              <Text
                style={{ fontSize: 14, color: "#777", textAlign: "center" }}
              >
                No admin had upload anything
              </Text>
            </View>
          ) : (
            recentCampaigns.map((campaign, index) => (
              <View
                key={campaign._id || index}
                animation="fadeInRight"
                delay={600 + index * 200}
                duration={800}
                style={styles.recentCard}
              >
                <Image
                  source={
                    campaign.thumbnailUrl
                      ? { uri: campaign.thumbnailUrl }
                      : require("../../assets/coverimg.png")
                  }
                  style={styles.recentImage}
                />
                <View style={styles.topOverlayRecent}>
                  <Text style={styles.overlayTitle}>{campaign.title}</Text>
                  <Text style={styles.overlayRight}>Details</Text>
                </View>
                <View style={styles.recentFloatingBox}>
                  <View style={styles.infoRow}>
                    <View>
                      <Text style={styles.smallHeading}>
                        {campaign.purpose || "Campaign"}
                      </Text>
                      <Text style={styles.subHeading}>Donations Goal</Text>
                      <Text style={styles.amount}>
                        ${campaign.goalAmount?.toLocaleString() || "0"}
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
                      style={styles.shareBtn}
                      onPress={() =>
                        navigation.navigate("DonationCheckout", {
                          campaignId: campaign._id,
                          campaign,
                        })
                      }
                    >
                      <Text style={styles.shareBtnText}>Donate</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.shareBtn}
                      onPress={() =>
                        navigation.navigate("VolunterApp", {
                          campaignId: campaign._id,
                        })
                      }
                    >
                      <Text style={styles.shareBtnText}>Volunteer</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.shareBtn}>
                      <Text style={styles.shareBtnText}>Share</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {/* EVENTS */}
        <View
          animation="fadeInLeft"
          delay={500}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Awareness Events</Text>
          <View style={styles.line} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ paddingLeft: responsiveWidth(4), marginTop: 10 }}
        >
          {loadingEvents ? (
            <ActivityIndicator
              size="small"
              color="#563073"
              style={{ marginTop: 20 }}
            />
          ) : events && events.length > 0 ? (
            events.map((item, index) => (
              <View
                key={item._id || index}
                animation="fadeInRight"
                delay={600 + index * 200}
                duration={800}
                style={styles.eventCardWrapper}
              >
                <Image
                  source={
                    item.thumbnailUrl
                      ? { uri: item.thumbnailUrl }
                      : require("../../assets/splashthird.png")
                  }
                  style={styles.eventBg}
                />
                <View style={styles.eventOverlay}>
                  <Text style={styles.eventHeading}>{item.title}</Text>
                  <Text style={styles.eventSub}>{item.host}</Text>
                  <Text style={styles.eventDate}>{item.date}</Text>

                  <View
                    animation="bounceIn"
                    delay={800}
                    style={styles.eventBtnRow}
                  >
                    <TouchableOpacity
                      style={styles.detailsEventBtn}
                      onPress={() => {
                        Toast.show({
                          type: "info",
                          text1: "Admin Access Required",
                          text2: "Please use the web panel for details.",
                        });
                      }}
                    >
                      <Text style={styles.detailsEventText}>Details</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.remindEventBtn}
                      onPress={() => {
                        Toast.show({
                          type: "info",
                          text1: "Admin Access Required",
                          text2: "Please use the web panel for reminders.",
                        });
                      }}
                    >
                      <Text style={styles.remindEventText}>Remind me</Text>
                      <Ionicons
                        name="notifications-outline"
                        size={18}
                        color="#FFFFFF"
                        style={{ marginLeft: 6 }}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View
              style={{
                marginTop: 20,
                alignItems: "center",
                width: responsiveWidth(90),
                paddingBottom: 20,
              }}
            >
              <Text
                style={{
                  fontSize: moderateScale(14),
                  color: "#777",
                  textAlign: "center",
                }}
              >
                No events uploaded by admin
              </Text>
            </View>
          )}
        </ScrollView>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default CharityHomeScreen;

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
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    paddingHorizontal: responsiveWidth(4),
    justifyContent: "space-between",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#563073",
    borderRadius: 20,
    height: moderateScale(40),
    flex: 1,
    paddingHorizontal: 12,
  },
  optionIconBox: {
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  searchInput: { flex: 1, fontSize: 14, paddingLeft: 6 },
  tabsRow: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: responsiveWidth(4),
    marginTop: 18,
  },
  inactiveTab: {
    borderWidth: 1,
    borderColor: "#59307A",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  inactiveTabText: { color: "#59307A", fontWeight: "600", fontSize: 12 },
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
  activeCard: {
    width: responsiveWidth(90),
    marginRight: 16,
    borderRadius: 18,
    overflow: "hidden",
  },
  activeCardImage: {
    width: responsiveWidth(100),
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
  recentCard: {
    width: responsiveWidth(90),
    marginRight: 16,
    borderRadius: 16,
    backgroundColor: "#fff",
    paddingBottom: 70,
  },
  recentImage: {
    width: "100%",
    height: responsiveHeight(30),
    borderRadius: 16,
    borderColor: "#563073",
    borderWidth: 2,
  },
  recentFloatingBox: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 10,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 16,
    borderColor: "#563073",
    borderWidth: 2,
  },
  topOverlayRecent: {
    position: "absolute",
    top: 10,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  eventCardWrapper: {
    width: responsiveWidth(90),
    marginRight: 16,
    borderRadius: 18,
    overflow: "hidden",
  },
  eventBg: {
    width: "100%",
    height: responsiveHeight(18),
    borderRadius: 18,
  },
  eventOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(89, 48, 122, 0.78)",
    padding: 16,
  },
  eventHeading: { color: "#fff", fontSize: 20, fontWeight: "700" },
  eventSub: {
    color: "#fff",
    fontSize: moderateScale(20),
    marginTop: 6,
    fontWeight: "700",
  },
  eventDate: { color: "#fff", fontSize: moderateScale(14), marginTop: 4 },
  eventBtnRow: {
    flexDirection: "row",
    marginTop: moderateScale(10),
    gap: 10,
  },
  detailsEventBtn: {
    borderColor: "#fff",
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  detailsEventText: { color: "#FFFFFF", fontWeight: "700" },
  remindEventBtn: {
    borderColor: "#fff",
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  remindEventText: { color: "#FFFFFF", fontWeight: "700" },
  quickLinksContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(2),
    gap: 10,
  },
  quickLinkBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#301B69",
    paddingVertical: moderateScale(10),
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  quickLinkBtnAlt: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#9670FF",
    paddingVertical: moderateScale(10),
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  quickLinkText: {
    color: "#fff",
    fontSize: moderateScale(12),
    fontWeight: "600",
  },
});
