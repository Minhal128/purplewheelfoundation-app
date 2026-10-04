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
import { useNavigation } from "@react-navigation/native";

import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import Toast from "react-native-toast-message";

import MusicPlayButton from "./MusicPlayButton";
import { usePlayer } from "../../context/PlayerContext";
import { BASE_URL } from "../../config/api";

const PodcastCategoryScreen = () => {
  const navigation = useNavigation();
  const [selected, setSelected] = useState("All");
  const [loading, setLoading] = useState(true);
  const [podcastData, setPodcastData] = useState([]);
  const [artistsData, setArtistsData] = useState([]);

  const categories = [
    { title: "All", icon: "musical-notes" },
    { title: "Trending", icon: "mic" },
    { title: "New Releases", icon: "people" },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resPodcasts, resArtists] = await Promise.all([
        fetch(`${BASE_URL}/entertainment/content?category=Podcast`),
        fetch(`${BASE_URL}/entertainment/artists`),
      ]);

      const resultPodcasts = await resPodcasts.json();
      const resultArtists = await resArtists.json();

      if (resPodcasts.ok && resArtists.ok) {
        setPodcastData(resultPodcasts.data || []);
        setArtistsData(resultArtists.data || []);
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to fetch podcast data.",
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

  const getPodcastList = () => {
    if (selected === "Trending") {
      return podcastData.filter((item) => item.isFeatured);
    }
    if (selected === "New Releases") {
      return [...podcastData]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    }
    return podcastData;
  };

  const getContinueListening = () => {
    // For now just return some random podcasts or music
    return podcastData.slice(0, 4);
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
            <Ionicons name="arrow-back" style={{ marginTop: 8 }} size={20} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Podcast</Text>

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
            source={require("../../assets/podcast.png")}
            style={styles.bannerImg}
            resizeMode="cover"
          />
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerCategory}>PODCAST</Text>
            <Text style={styles.bannerTitle}>Stories That Move You</Text>
            <Text style={styles.bannerSubtitle}>
              Deep dives into culture, comedy, and more.
            </Text>
          </View>
        </View>

        {/* CATEGORY */}
        <View animation="fadeInUp" duration={800}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: 15 }}
            contentContainerStyle={{ paddingHorizontal: 20 }}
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
                    size={16}
                    style={{ marginTop: 4 }}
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

        <View style={{ marginTop: 10 }}>
          {loading ? (
            <ActivityIndicator
              size="large"
              color="#ff3b30"
              style={{ marginTop: 20 }}
            />
          ) : getPodcastList().length > 0 ? (
            getPodcastList().map((p, i) => (
              <View
                key={p._id || i}
                animation="fadeInUp"
                duration={700}
                delay={i * 120}
                style={styles.podcastRow}
              >
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("PodcastPreview", { content: p })
                  }
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Image
                      source={
                        p.thumbnailUrl
                          ? { uri: p.thumbnailUrl }
                          : require("../../assets/podcastimg.png")
                      }
                      style={styles.podcastImg}
                    />

                    <View style={{ marginLeft: 12 }}>
                      <Text style={styles.podcastTitle} numberOfLines={1}>
                        {p.title}
                      </Text>
                      <Text style={styles.podcastSubtitle} numberOfLines={1}>
                        Host:{" "}
                        {p.artist || (p.artistId ? p.artistId.name : "Unknown")}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>

                <Text style={styles.podcastTime}>{p.duration || "0:00"}</Text>
              </View>
            ))
          ) : (
            <Text
              style={{ textAlign: "center", marginVertical: 20, color: "#999" }}
            >
              No podcasts found.
            </Text>
          )}
        </View>

        {/* ARTISTS  */}
        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>
          Featured Creators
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
              No creators found.
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Continue Listening</Text>

        <View style={styles.gridContainer}>
          {getContinueListening().map((item, index) => (
            <View
              animation="zoomIn"
              duration={600}
              delay={index * 100}
              key={item._id || index}
              style={styles.card}
            >
              <Image
                source={
                  item.thumbnailUrl
                    ? { uri: item.thumbnailUrl }
                    : require("../../assets/musicfirst.png")
                }
                style={styles.cardImg}
              />

              <TouchableOpacity
                style={styles.cardPlay}
                onPress={() =>
                  navigation.navigate("PodcastPreview", { content: item })
                }
              >
                <Ionicons
                  name="play"
                  size={16}
                  color="#fff"
                  style={{ left: 1 }}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.heartIcon}>
                <Ionicons name="heart" color="#fff" size={18} />
              </TouchableOpacity>

              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.cardArtist} numberOfLines={1}>
                {item.artist ||
                  (item.artistId ? item.artistId.name : "Unknown")}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* BOTTOM PLAYER */}
      <View style={styles.fixedPlayer}>
        <MusicPlayButton />
      </View>
    </View>
  );
};

export default PodcastCategoryScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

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
  },
  bannerTextBottom: {
    color: "#FFFFFF",
    fontSize: moderateScale(20),
    fontWeight: "500",
    paddingRight: moderateScale(100),
  },

  bannerCategory: {
    color: "#7752EA",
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
    marginBottom: moderateScale(15),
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
    marginTop: moderateScale(20),
    paddingHorizontal: moderateScale(22),
    fontFamily: "PlusJakartaSans-Bold",
  },

  podcastRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: moderateScale(22),
    marginBottom: moderateScale(15),
  },

  podcastImg: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(12),
  },

  podcastTitle: {
    fontSize: moderateScale(15),
    fontFamily: "PlusJakartaSans-Bold",
  },

  podcastSubtitle: {
    fontSize: moderateScale(12),
    color: "#777",
    marginTop: moderateScale(4),
  },

  podcastTime: {
    fontSize: moderateScale(12),
    fontFamily: "PlusJakartaSans-Bold",
    color: "#333",
  },

  artistRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: moderateScale(20),
    marginTop: moderateScale(18),
    marginBottom: moderateScale(10),
  },

  artistImg: {
    width: responsiveWidth(24),
    height: responsiveWidth(24),
    borderRadius: responsiveWidth(10),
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

  fixedPlayer: {
    position: "absolute",
    bottom: responsiveHeight(1.5),
    alignSelf: "center",
    zIndex: 999,
  },
});
