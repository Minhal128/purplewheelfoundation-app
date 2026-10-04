import React, { useState, useEffect } from "react";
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
import { useNavigation } from "@react-navigation/native";
import { BASE_URL } from "../../config/api";
import Toast from "react-native-toast-message";

const StoryScreen = () => {
  const navigation = useNavigation();

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [testimonials, setTestimonials] = useState([]);
  const [loadingTesti, setLoadingTesti] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const response = await fetch(`${BASE_URL}/charity/campaigns`);
      const data = await response.json();
      if (response.ok && data.data) {
        setCampaigns(data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }

    try {
      const resTesti = await fetch(`${BASE_URL}/charity/testimonials`);
      const testiData = await resTesti.json();
      if (resTesti.ok && testiData.data) {
        setTestimonials(testiData.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingTesti(false);
    }
  };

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
            <TouchableOpacity
              onPress={() => {
                Toast.show({
                  type: "info",
                  text1: "Admin Access Required",
                  text2: "Please use the web panel to manage content.",
                });
              }}
            >
              <Image
                source={require("../../assets/menu.png")}
                style={styles.iconSmall}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* STORIES HEADING */}
        <View
          animation="fadeInLeft"
          delay={300}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Stories & Impact</Text>
        </View>

        {/* STORIES SLIDER */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ paddingLeft: responsiveWidth(4), marginTop: 10 }}
        >
          {loading ? (
            <ActivityIndicator
              size="large"
              color="#563073"
              style={{ marginHorizontal: 20, marginTop: 40 }}
            />
          ) : campaigns.length > 0 ? (
            campaigns.map((item, index) => (
              <View
                key={item._id || index}
                animation="fadeInRight"
                delay={400 + (index % 3) * 200}
                duration={800}
                style={styles.activeCard}
              >
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("StoryDetail", {
                      campaignId: item._id,
                      campaign: item,
                    })
                  }
                >
                  <Image
                    source={
                      item.thumbnailUrl
                        ? { uri: item.thumbnailUrl }
                        : require("../../assets/stories.png")
                    }
                    style={styles.activeCardImage}
                  />
                </TouchableOpacity>

                {/* WHITE BOX */}
                <View style={styles.cardInnerBox}>
                  <Text style={styles.storyTitle}>{item.title}</Text>
                  <Text style={styles.storyDesc} numberOfLines={2}>
                    {item.description ||
                      "Join this campaign to make a real impact."}
                  </Text>

                  {/* BUTTONS */}
                  <View
                    animation="bounceIn"
                    delay={800}
                    style={styles.actionRow}
                  >
                    <TouchableOpacity
                      style={styles.volunteerBtn}
                      onPress={() =>
                        navigation.navigate("VolunterApp", {
                          campaignId: item._id,
                        })
                      }
                    >
                      <Text style={styles.volunteerBtnText}>Volunteer</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.volunteerBtn}>
                      <Text style={styles.volunteerBtnText}>Share</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <Text style={{ marginHorizontal: 20 }}>No stories available.</Text>
          )}
        </ScrollView>

        {/* GAP */}
        <View style={{ height: responsiveHeight(5) }} />

        {/* NEW SECTION */}
        <View
          animation="fadeInUp"
          duration={800}
          style={styles.newSectionContainer}
        >
          <TouchableOpacity
            style={styles.purpleBtn}
            onPress={() => {
              Toast.show({
                type: "info",
                text1: "No Active Campaigns",
                text2: "There is currently no active campaign from the admin.",
              });
            }}
          >
            <Text style={styles.purpleBtnText}>Active Campaigns</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.redBtn}
            onPress={() => {
              Toast.show({
                type: "info",
                text1: "Merchandise Unavailable",
                text2: "No merchandise is uploaded by admin.",
              });
            }}
          >
            <Text style={styles.redBtnText}>Buy Merch to Support</Text>
          </TouchableOpacity>

          <Text style={styles.mainHeading}>
            Your Donations Brings back Hope
          </Text>

          {/* TESTIMONIALS */}
          <View style={styles.testimonialHeader}>
            <Text style={styles.testimonialTitle}>Testimonials</Text>
            <View style={styles.line} />
          </View>

          {loadingTesti ? (
            <ActivityIndicator
              size="small"
              color="#563073"
              style={{ marginTop: 20 }}
            />
          ) : testimonials.length > 0 ? (
            testimonials.map((item, index) => (
              <View
                key={item._id || index}
                style={[
                  styles.testimonialBox,
                  index === 0
                    ? { marginTop: moderateScale(25) }
                    : { marginTop: moderateScale(10) },
                ]}
              >
                <Text style={styles.testimonialText}>{item.text}</Text>
                <Text style={styles.personName}>• {item.name}</Text>
              </View>
            ))
          ) : (
            <View
              style={{ marginTop: moderateScale(20), alignItems: "center" }}
            >
              <Text
                style={{
                  fontSize: moderateScale(14),
                  color: "#777",
                  textAlign: "center",
                }}
              >
                No admin had upload anything
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.purpleBtnBottom}>
            <Text style={styles.purpleBtnText}>Our Honorable Sponsors</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default StoryScreen;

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

  sectionRow: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(20),
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#121212",
    marginBottom: moderateScale(10),
  },

  activeCard: {
    width: responsiveWidth(90),
    marginRight: moderateScale(16),
    borderRadius: 18,
  },
  activeCardImage: {
    width: responsiveWidth(90),
    height: responsiveHeight(45),
    borderRadius: 18,
    borderColor: "#563073",
    borderWidth: 2,
  },

  cardInnerBox: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    backgroundColor: "#fff",
    padding: moderateScale(15),
    borderRadius: 16,
    borderColor: "#563073",
    borderWidth: 2,
  },

  storyTitle: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#121212",
  },
  storyDesc: {
    marginTop: moderateScale(6),
    fontSize: moderateScale(10),
    color: "#555",
  },

  actionRow: {
    flexDirection: "row",
    marginTop: 12,
    gap: 10,
  },

  volunteerBtn: {
    backgroundColor: "#563073",
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(24),
    borderRadius: 10,
  },
  volunteerBtnText: {
    color: "#fff",
    fontWeight: "700",
  },

  newSectionContainer: {
    paddingHorizontal: responsiveWidth(5),
  },

  purpleBtn: {
    backgroundColor: "#4F1A77",
    paddingVertical: moderateScale(12),
    borderRadius: 20,
    alignItems: "center",
  },
  purpleBtnBottom: {
    backgroundColor: "#4F1A77",
    paddingVertical: moderateScale(12),
    borderRadius: 20,
    alignItems: "center",
    marginTop: moderateScale(20),
  },
  purpleBtnText: { color: "#fff", fontWeight: "700" },

  redBtn: {
    backgroundColor: "#FF3D3D",
    paddingVertical: moderateScale(12),
    borderRadius: 20,
    marginTop: moderateScale(10),
    alignItems: "center",
  },
  redBtnText: { color: "#fff", fontWeight: "700" },

  mainHeading: {
    textAlign: "center",
    marginTop: moderateScale(20),
    color: "#563073",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },

  testimonialHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(20),
  },
  testimonialTitle: { fontSize: moderateScale(14), fontWeight: "700" },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#000",
    marginLeft: 10,
  },

  testimonialBox: {
    padding: moderateScale(12),
    borderRadius: 10,
    borderColor: "#563073",
    borderWidth: 1,
    backgroundColor: "#fff",
  },
  testimonialText: { fontSize: moderateScale(12), color: "#444" },
  personName: {
    marginTop: 5,
    color: "#000",
    fontSize: moderateScale(12),
    fontWeight: "600",
  },
});
