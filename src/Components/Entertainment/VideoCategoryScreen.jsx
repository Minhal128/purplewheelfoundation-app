import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation, useRoute } from "@react-navigation/native";

import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import Toast from "react-native-toast-message";

import MusicPlayButton from "../../Components/Entertainment/MusicPlayButton";
import { usePlayer } from "../../context/PlayerContext";
import { BASE_URL } from "../../config/api";

const VideoCategoryScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const initialCategory =
    route.params && route.params.category ? route.params.category : "Video";

  const [selected, setSelected] = useState("All");
  const [loading, setLoading] = useState(true);
  const [videoData, setVideoData] = useState([]);
  const [artistsData, setArtistsData] = useState([]);

  const categories = [
    { title: "All", icon: "musical-notes" },
    { title: "Trending", icon: "mic" },
    { title: "Shorts", icon: "people" },
  ];

  useEffect(() => {
    fetchData();
  }, [initialCategory]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let url = `${BASE_URL}/entertainment/content?type=video`;
      if (initialCategory !== "Video") {
        url += `&category=${encodeURIComponent(initialCategory)}`;
      }

      const [resVideos, resArtists] = await Promise.all([
        fetch(url),
        fetch(`${BASE_URL}/entertainment/artists`),
      ]);

      const resultVideos = await resVideos.json();
      const resultArtists = await resArtists.json();

      if (resVideos.ok && resArtists.ok) {
        setVideoData(resultVideos.data || []);
        setArtistsData(resultArtists.data || []);
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to fetch video data.",
        });
      }
    } catch (error) {
      console.error("Fetch error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Network error occurred.",
      });
    } finally {
      setLoading(false);
    }
  };

  const getVideoList = () => {
    if (selected === "Trending") {
      return videoData.filter((item) => item.isFeatured);
    }
    if (selected === "Shorts") {
      return videoData.filter(
        (item) =>
          item.category === "Shorts" ||
          (item.duration && item.duration < "1:00"),
      );
    }
    return videoData;
  };

  const getNewReleases = () => {
    return [...videoData]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: responsiveHeight(12) }}
      >
        {/* HEADER */}
        <View animation="fadeInDown" duration={800} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons
              name="arrow-back"
              style={{ marginTop: moderateScale(8) }}
              size={moderateScale(20)}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{initialCategory}</Text>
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
          </View>
        </View>

        {/* BANNER SECTION */}
        <View animation="zoomIn" duration={1000} style={styles.bannerContainer}>
          <Image
            source={require("../../assets/video.png")}
            style={styles.bannerImg}
            resizeMode="cover"
          />
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerCategory}>
              {initialCategory === "Video"
                ? "VIDEOS"
                : initialCategory.toUpperCase()}
            </Text>
            <Text style={styles.bannerTitle}>Entertainment Redefined</Text>
            <Text style={styles.bannerSubtitle}>
              Watch the best moments and live performances.
            </Text>
          </View>
        </View>

        {/* CATEGORY TABS */}
        <View animation="fadeInUp" duration={800}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: moderateScale(15) }}
            contentContainerStyle={{ paddingHorizontal: moderateScale(20) }}
          >
            <View style={{ flexDirection: "row" }}>
              {categories.map((item) => (
                <TouchableOpacity
                  key={item.title}
                  style={[
                    styles.categoryBtn,
                    selected === item.title && styles.categorySelected,
                  ]}
                  onPress={() => setSelected(item.title)}
                >
                  <Ionicons
                    name={item.icon}
                    size={moderateScale(16)}
                    style={{ marginTop: moderateScale(4) }}
                    color={selected === item.title ? "#fff" : "#ff3b30"}
                  />
                  <Text
                    style={[
                      styles.categoryText,
                      selected === item.title && { color: "#fff" },
                    ]}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* SECTION TITLE */}
        <Text style={styles.sectionTitle}>
          {selected === "All"
            ? ""
            : selected === "Trending"
              ? "Trending Music"
              : "Shorts"}
        </Text>

        {/* MUSIC LIST (Converted to Video List) */}
        <View style={styles.gridContainer}>
          {loading ? (
            <ActivityIndicator
              size="large"
              color="#ff3b30"
              style={{ marginTop: 20 }}
            />
          ) : getVideoList().length > 0 ? (
            getVideoList().map((item, index) => (
              <View
                animation="zoomIn"
                duration={600}
                delay={index * 100}
                key={item._id || index}
                style={styles.card}
              >
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("VideoPreview", { content: item })
                  }
                >
                  <Image
                    source={
                      item.thumbnailUrl
                        ? { uri: item.thumbnailUrl }
                        : require("../../assets/musicfirst.png")
                    }
                    style={styles.cardImg}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cardPlay}
                  onPress={() =>
                    navigation.navigate("VideoPreview", { content: item })
                  }
                >
                  <Ionicons
                    name="play"
                    size={moderateScale(16)}
                    color="#fff"
                    style={{ left: 1 }}
                  />
                </TouchableOpacity>

                <TouchableOpacity style={styles.heartIcon}>
                  <Ionicons
                    name="heart"
                    color="#fff"
                    size={moderateScale(18)}
                  />
                </TouchableOpacity>

                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.cardArtist} numberOfLines={1}>
                  {item.artist ||
                    (item.artistId ? item.artistId.name : "Unknown")}
                </Text>
              </View>
            ))
          ) : (
            <Text
              style={{ textAlign: "center", marginVertical: 20, color: "#999" }}
            >
              No videos found.
            </Text>
          )}
        </View>

        <View
          animation="fadeInUp"
          duration={800}
          delay={200}
          style={{
            paddingHorizontal: responsiveWidth(5),
            marginTop: moderateScale(20),
          }}
        >
          <Text style={styles.trendingTitle}>New Releases</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingLeft: responsiveWidth(5),
            paddingRight: responsiveWidth(2),
          }}
        >
          {getNewReleases().length > 0 ? (
            getNewReleases().map((item, index) => (
              <TouchableOpacity
                key={item._id || index}
                onPress={() =>
                  navigation.navigate("VideoPreview", { content: item })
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

                  <View style={styles.iconContainer}>
                    <Ionicons name="play" size={24} color="#fff" />
                  </View>

                  <Text style={styles.trendingCardText} numberOfLines={1}>
                    {item.title}
                  </Text>

                  <Text style={styles.trendingCardSubtitle}>
                    {item.duration || "0:00"} min
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={{ color: "#999", marginHorizontal: 20 }}>
              No new releases.
            </Text>
          )}
        </ScrollView>

        {/* TOP ARTISTS */}
        <Text
          animation="fadeInUp"
          duration={800}
          style={[styles.sectionTitle, { marginTop: moderateScale(20) }]}
        >
          Popular Creators
        </Text>

        <View animation="fadeInUp" duration={800} style={styles.artistRow}>
          {artistsData.length > 0 ? (
            artistsData.map((a, i) => (
              <TouchableOpacity
                key={a._id || i}
                onPress={() =>
                  navigation.navigate("ArtistProfile", { artist: a })
                }
              >
                <Image
                  source={
                    a.profileImage
                      ? { uri: a.profileImage }
                      : require("../../assets/user.png")
                  }
                  style={styles.artistImg}
                />
              </TouchableOpacity>
            ))
          ) : (
            <Text style={{ color: "#999", marginLeft: 20 }}>
              No creators listed yet.
            </Text>
          )}
        </View>
      </ScrollView>

      {/* BOTTOM PLAYER */}
      <View style={styles.fixedPlayer}>
        <MusicPlayButton />
      </View>
    </View>
  );
};

export default VideoCategoryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  header: {
    marginTop: responsiveHeight(5),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: moderateScale(20),
  },

  headerTitle: {
    fontSize: moderateScale(18),
    fontFamily: "PlusJakartaSans-Bold",
  },

  bannerContainer: {
    marginTop: responsiveHeight(4),
    marginHorizontal: moderateScale(20),
  },

  bannerImg: {
    width: "100%",
    height: responsiveHeight(24),
    borderRadius: moderateScale(20),
  },

  bannerTextContainer: {
    position: "absolute",
    left: moderateScale(14),
    bottom: moderateScale(14),
  },

  bannerText: {
    color: "#A5A5A5",
    fontSize: moderateScale(14),
    fontWeight: "500",
    paddingRight: moderateScale(80),
  },
  bannerTextTop: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "500",
    paddingRight: moderateScale(100),
  },
  bannerCategory: {
    color: "#08A6C3",
    fontSize: moderateScale(12),
    fontFamily: "PlusJakartaSans-Bold",
    marginBottom: 4,
  },

  bannerTitle: {
    color: "#fff",
    fontSize: moderateScale(18),
    fontFamily: "PlusJakartaSans-Bold",
  },

  bannerSubtitle: {
    color: "#A5A5A5",
    fontSize: moderateScale(11),
    fontFamily: "PlusJakartaSans-Medium",
    marginTop: 2,
  },

  profileImage: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: 50,
  },

  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(12),
    marginTop: 8,
  },

  notificationImage: {
    width: moderateScale(22),
    height: moderateScale(22),
    resizeMode: "contain",
  },
  playCircle: {
    position: "absolute",
    bottom: moderateScale(12),
    right: moderateScale(12),
    backgroundColor: "#563073",
    width: moderateScale(45),
    height: moderateScale(45),
    borderRadius: moderateScale(40),
    justifyContent: "center",
    alignItems: "center",
  },

  categoryBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ff3b30",
    paddingHorizontal: moderateScale(20),
    paddingVertical: moderateScale(7),
    borderRadius: moderateScale(10),
    marginRight: moderateScale(10),
    marginTop: moderateScale(15),
  },

  categorySelected: {
    backgroundColor: "#ff3b30",
  },

  categoryText: {
    marginLeft: moderateScale(5),
    color: "#ff3b30",
    fontSize: moderateScale(15),
    fontWeight: "700",
  },

  sectionTitle: {
    fontSize: moderateScale(18),
    paddingHorizontal: moderateScale(22),
    fontFamily: "PlusJakartaSans-Bold",
  },

  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: moderateScale(15),
    marginHorizontal: moderateScale(20),
  },

  card: {
    width: "46%",
    marginBottom: moderateScale(18),
  },

  cardImg: {
    width: "100%",
    height: responsiveHeight(18),
    borderRadius: moderateScale(12),
  },

  cardTitle: {
    fontSize: moderateScale(16),
    marginTop: moderateScale(8),
    fontFamily: "PlusJakartaSans-Bold",
  },

  cardArtist: {
    fontSize: moderateScale(12),
    color: "#777",
    fontFamily: "PlusJakartaSans-Bold",
  },

  heartIcon: {
    position: "absolute",
    top: moderateScale(8),
    right: moderateScale(8),
  },

  cardPlay: {
    position: "absolute",
    top: "30%",
    left: "38%",
    width: moderateScale(38),
    height: moderateScale(38),
    borderRadius: moderateScale(35),
    backgroundColor: "#FD0202",
    justifyContent: "center",
    alignItems: "center",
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
    backgroundColor: "#FD0202",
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

  artistRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: moderateScale(20),
    marginTop: moderateScale(10),
  },

  artistImg: {
    width: responsiveWidth(24),
    height: responsiveWidth(24),
    borderRadius: responsiveWidth(10),
  },

  fixedPlayer: {
    position: "absolute",
    bottom: responsiveHeight(1.5),
    alignSelf: "center",
    zIndex: 999,
  },
});
