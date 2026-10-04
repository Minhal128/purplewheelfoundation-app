import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import MusicPlayButton from "../../Components/Entertainment/MusicPlayButton";
import { useNavigation } from "@react-navigation/native";
import { BASE_URL } from "../../config/api";

const ExploreScreen = () => {
  const navigation = useNavigation();
  const [trending, setTrending] = useState([]);
  const [recommended, setRecommended] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [featRes, reqRes] = await Promise.all([
        fetch(`${BASE_URL}/entertainment/featured`),
        fetch(`${BASE_URL}/entertainment/content`),
      ]);
      const featData = await featRes.json();
      const reqData = await reqRes.json();

      if (featRes.ok && featData.data) {
        setTrending(featData.data);
      }
      if (reqRes.ok && reqData.data) {
        // Just take some items for recommended
        setRecommended(reqData.data.slice(0, 6));
      }
    } catch (e) {
      console.log("Error fetching explore data:", e);
    }
  };

  // Static categories

  const categories = [
    {
      title: "Music",
      color: "#FD0202",
      icon: "musical-notes",
      route: "MusicCategory",
      params: {},
    },
    {
      title: "Podcast",
      color: "#7752EA",
      icon: "mic",
      route: "PodcastCategory",
      params: {},
    },
    {
      title: "Live Shows",
      color: "#08A6C3",
      icon: "play-circle",
      route: "VideoCategory",
      params: { category: "Live Shows" },
    },
    {
      title: "Comedy",
      color: "#EDAB0F",
      icon: "happy",
      route: "VideoCategory",
      params: { category: "Comedy" },
    },
    {
      title: "Videos",
      color: "#563073",
      icon: "film",
      route: "VideoCategory",
      params: { category: "Video" },
    },
    {
      title: "Culture",
      color: "#0EB17C",
      icon: "play",
      route: "VideoCategory",
      params: { category: "Culture" },
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {/* TOP BAR */}
        <View animation="fadeInDown" duration={800} style={styles.topBar}>
          <Image
            source={require("../../assets/first.png")}
            style={styles.logo}
          />

          <View style={styles.rightIcons}>
            <TouchableOpacity
              onPress={() => navigation.navigate("Notification")}
            >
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
          </View>
        </View>

        {/* TITLES */}
        <View animation="fadeInUp" duration={700}>
          <Text style={styles.mainTitle}>Explore</Text>
          <Text style={styles.subTitle}>
            Discover trending tracks, live shows, and creators you'll love.
          </Text>
        </View>

        {/* SEARCH ROW */}
        <View animation="fadeInUp" duration={800} delay={150}>
          <View style={styles.searchRow}>
            <View
              animation="fadeInUp"
              duration={800}
              delay={200}
              style={styles.searchBox}
            >
              <Ionicons
                name="search"
                size={20}
                color="#121212"
                style={{ marginRight: 8 }}
              />

              <TextInput
                placeholder="Search music, shows, or creators..."
                placeholderTextColor="black"
                style={styles.searchInput}
              />
            </View>

            <TouchableOpacity style={styles.filterIconBox}>
              <Ionicons name="options-outline" size={18} color="black" />
            </TouchableOpacity>
          </View>
        </View>

        {/* CATEGORIES */}
        <Text
          animation="fadeInUp"
          duration={800}
          delay={250}
          style={styles.sectionTitle}
        >
          Categories
        </Text>

        <View animation="fadeInUp" delay={300} style={styles.categoriesWrapper}>
          {categories.map((item, index) => (
            <TouchableOpacity
              key={index}
              activeOpacity={0.8}
              onPress={() =>
                item.route && navigation.navigate(item.route, item.params)
              }
              style={[styles.categoryBtn, { backgroundColor: item.color }]}
            >
              <Ionicons name={item.icon} size={22} color="#fff" />
              <Text style={styles.categoryBtnText}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TRENDING */}
        <View
          animation="fadeInUp"
          duration={800}
          delay={350}
          style={styles.trendingHeader}
        >
          <Text style={styles.trendingTitle}>Trending Now</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingLeft: responsiveWidth(5),
            paddingRight: responsiveWidth(2),
          }}
        >
          {trending.map((item, index) => (
            <TouchableOpacity
              key={item._id || index}
              onPress={() =>
                navigation.navigate("MusicPreview", { content: item })
              }
            >
              <View
                animation="fadeInRight"
                delay={200 * index}
                style={styles.trendingCard}
              >
                <Image
                  source={
                    item.thumbnailUrl
                      ? { uri: item.thumbnailUrl }
                      : require("../../assets/trending.png")
                  }
                  style={styles.trendingImage}
                />

                <View
                  style={[
                    styles.iconContainer,
                    { top: "30%", left: "42%", transform: [{ translateX: 0 }] },
                  ]}
                >
                  <Ionicons
                    name={item.category === "Podcast" ? "mic" : "play"}
                    size={24}
                    color="#fff"
                  />
                </View>

                <Text style={styles.trendingCardText} numberOfLines={1}>
                  {item.title}
                </Text>

                <Text style={styles.trendingCardSubtitle} numberOfLines={1}>
                  {item.category || "Featured"}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* RECOMMENDED */}
        <Text
          animation="fadeInUp"
          duration={800}
          delay={400}
          style={styles.sectionTitle}
        >
          Recommended For You
        </Text>

        <View animation="fadeInUp" delay={450} style={styles.recommendedGrid}>
          {recommended.map((item, index) => (
            <TouchableOpacity
              key={item._id || index}
              onPress={() =>
                navigation.navigate("MusicPreview", { content: item })
              }
            >
              <Image
                animation="zoomIn"
                delay={index * 150}
                source={
                  item.thumbnailUrl
                    ? { uri: item.thumbnailUrl }
                    : require("../../assets/music1.png")
                }
                style={styles.recommendedImg}
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* FIXED PLAYER */}
      <View style={styles.fixedPlayer}>
        <MusicPlayButton />
      </View>
    </View>
  );
};

export default ExploreScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: moderateScale(10),
    marginTop: moderateScale(35),
    paddingHorizontal: responsiveWidth(5),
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
    borderRadius: 50,
    resizeMode: "contain",
  },

  mainTitle: {
    color: "#FD0202",
    marginTop: moderateScale(10),
    fontSize: moderateScale(26),
    fontFamily: "PlusJakartaSans-Bold",
    paddingHorizontal: responsiveWidth(5),
  },

  subTitle: {
    marginTop: moderateScale(6),
    fontSize: moderateScale(14),
    color: "#121212",
    paddingHorizontal: responsiveWidth(5),
  },

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
    marginTop: moderateScale(18),
  },

  searchBox: {
    flex: 1,
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(10),
    height: responsiveHeight(5.5),
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#121212",
    borderWidth: 1,
    marginRight: moderateScale(10),
  },

  filterIconBox: {
    width: responsiveWidth(11),
    height: responsiveWidth(11),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: "#121212",
    alignItems: "center",
    justifyContent: "center",
  },

  searchInput: { fontSize: moderateScale(14), flex: 1 },

  sectionTitle: {
    marginTop: moderateScale(25),
    fontSize: moderateScale(20),
    fontFamily: "PlusJakartaSans-Bold",
    paddingHorizontal: responsiveWidth(5),
    color: "#121212",
    marginBottom: moderateScale(18),
  },

  categoriesWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(5),
  },

  categoryBtn: {
    width: responsiveWidth(43.5),
    height: responsiveHeight(7),
    borderRadius: moderateScale(12),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: moderateScale(8),
    marginBottom: moderateScale(12),
  },

  categoryBtnText: {
    color: "#fff",
    fontSize: moderateScale(14),
    fontFamily: "PlusJakartaSans-SemiBold",
    paddingLeft: moderateScale(8),
  },

  trendingHeader: {
    paddingHorizontal: responsiveWidth(5),
    marginTop: moderateScale(15),
  },

  trendingTitle: {
    fontSize: moderateScale(20),
    fontFamily: "PlusJakartaSans-Bold",
    color: "#121212",
    marginBottom: moderateScale(20),
  },

  trendingCard: {
    marginRight: moderateScale(20),
    width: responsiveWidth(56),
  },

  trendingImage: {
    width: responsiveWidth(54),
    height: responsiveHeight(24),
    borderRadius: moderateScale(12),
  },

  iconContainer: {
    position: "absolute",
    top: "32.5%",
    left: "40%",
    backgroundColor: "#A1A1A1",
    padding: moderateScale(10),
    borderRadius: moderateScale(50),
  },

  trendingCardText: {
    marginTop: moderateScale(8),
    fontSize: moderateScale(16),
    fontFamily: "PlusJakartaSans-Bold",
    color: "#121212",
  },

  trendingCardSubtitle: {
    fontSize: moderateScale(14),
    color: "#A5A5A5",
    marginTop: 2,
  },

  recommendedGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(5),
    marginBottom: moderateScale(40),
  },

  recommendedImg: {
    width: responsiveWidth(25),
    height: responsiveWidth(25),
    borderRadius: responsiveWidth(10),
    marginBottom: moderateScale(18),
    resizeMode: "cover",
  },

  fixedPlayer: {
    position: "absolute",
    bottom: responsiveHeight(1.5),
    alignSelf: "center",
    zIndex: 999,
  },
});
