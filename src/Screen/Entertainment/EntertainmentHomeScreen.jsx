import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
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
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

const EntertainmentHomeScreen = () => {
  const navigation = useNavigation();
  const [activeCategory, setActiveCategory] = useState("Music");
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState({
    Music: [],
    Podcast: [],
    "Live Shows": [],
  });
  const [featuredContent, setFeaturedContent] = useState([]);

  const categories = [
    { id: 1, name: "Music", icon: "musical-notes" },
    { id: 2, name: "Podcast", icon: "mic" },
    { id: 3, name: "Live Shows", icon: "people" },
  ];

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const [resAll, resFeatured] = await Promise.all([
        fetch(`${BASE_URL}/entertainment/content`),
        fetch(`${BASE_URL}/entertainment/featured`),
      ]);

      const textAll = await resAll.text();
      const textFeatured = await resFeatured.text();

      let resultAll, resultFeatured;
      try {
        resultAll = JSON.parse(textAll);
        resultFeatured = JSON.parse(textFeatured);
      } catch (parseError) {
        console.error("JSON Parse error on Entertainment:", parseError);
        console.error("Response All:", textAll.substring(0, 100));
        console.error("Response Featured:", textFeatured.substring(0, 100));
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Server returned invalid response.",
        });
        setLoading(false);
        return;
      }

      if (resAll.ok && resFeatured.ok) {
        setFeaturedContent(resultFeatured.data || []);

        const allData = resultAll.data || [];
        const music = allData.filter((item) => item.category === "Music");
        const podcasts = allData.filter((item) => item.category === "Podcast");
        const shows = allData.filter((item) => item.category === "Live Shows");

        setContent({
          Music: music,
          Podcast: podcasts,
          "Live Shows": shows,
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to fetch content.",
        });
      }
    } catch (error) {
      console.error("Fetch content error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Network error. Please check your connection.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {/* TOP BAR */}
        <View animation="fadeInDown" duration={800} style={styles.topBar}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginRight: moderateScale(10) }}
            >
              <Ionicons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>
            <Image
              source={require("../../assets/first.png")}
              style={styles.logo}
            />
          </View>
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

        {/* SEARCH BAR */}
        <View
          animation="fadeInUp"
          duration={800}
          delay={100}
          style={styles.searchBox}
        >
          <Ionicons
            name="search"
            size={20}
            color="gray"
            style={{ marginRight: 8 }}
          />
          <TextInput
            placeholder="Search music, shows, or creators..."
            placeholderTextColor="black"
            style={styles.searchInput}
          />
        </View>

        <Text
          animation="fadeInUp"
          duration={800}
          delay={150}
          style={styles.title}
        >
          Stream What You Love Anytime.
        </Text>

        {/* QUICK LINKS */}
        <View style={styles.quickLinksContainer}>
          <TouchableOpacity
            style={styles.quickLinkBtn}
            onPress={() => navigation.navigate("CharityWelcome")}
          >
            <Ionicons name="heart" size={moderateScale(16)} color="#fff" />
            <Text style={styles.quickLinkText}>Campaigns</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLinkBtnAlt}
            onPress={() => navigation.navigate("MPWelcome")}
          >
            <Ionicons name="newspaper" size={moderateScale(16)} color="#fff" />
            <Text style={styles.quickLinkText}>Blog/Post</Text>
          </TouchableOpacity>
        </View>

        {/* HORIZONTAL CARDS */}
        <View animation="fadeInUp" duration={800} delay={200}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled={true}
            contentContainerStyle={{
              paddingLeft: responsiveWidth(5),
              paddingRight: responsiveWidth(5),
            }}
          >
            <View style={styles.cardContainer}>
              {featuredContent.length > 0 ? (
                featuredContent.map((item, index) => (
                  <View
                    key={item._id}
                    animation="fadeInUp"
                    duration={800}
                    delay={250 + index * 50}
                    style={[
                      styles.cardWrapper,
                      index === featuredContent.length - 1
                        ? { marginRight: 0 }
                        : {},
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate("MusicPreview", { content: item })
                      }
                    >
                      <Image
                        source={
                          item.thumbnailUrl
                            ? { uri: item.thumbnailUrl }
                            : require("../../assets/homefirst.png")
                        }
                        style={styles.card}
                      />
                    </TouchableOpacity>
                    <Text style={styles.cardText} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View style={styles.cardButton}>
                      <Text style={styles.cardButtonText}>
                        {item.category || "Featured"}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={{ marginHorizontal: 20, color: "#999" }}>
                  No featured content currently.
                </Text>
              )}
            </View>
          </ScrollView>
        </View>

        {/* CATEGORIES */}
        <View animation="fadeInUp" duration={800} delay={350}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingLeft: responsiveWidth(5),
              paddingRight: responsiveWidth(2),
              marginTop: moderateScale(30),
            }}
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat.name;
              return (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setActiveCategory(cat.name)}
                  style={[
                    styles.categoryButton,
                    {
                      backgroundColor: isActive ? "#FD0202" : "#fff",
                      borderColor: isActive ? "#FD0202" : "#FD0202",
                    },
                  ]}
                >
                  <Ionicons
                    name={cat.icon}
                    size={16}
                    color={isActive ? "#fff" : "#FD0202"}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    style={[
                      styles.categoryText,
                      { color: isActive ? "#fff" : "#FD0202" },
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* HEADING */}
        <View
          animation="fadeInUp"
          duration={800}
          delay={400}
          style={styles.headingRow}
        >
          <Text style={styles.heading}>Recent {activeCategory}</Text>
          <View style={styles.seeAllRow}>
            <Text
              style={styles.seeAllText}
              onPress={() => {
                if (activeCategory === "Music")
                  navigation.navigate("MusicCategory");
                else if (activeCategory === "Podcast")
                  navigation.navigate("PodcastCategory");
                else if (activeCategory === "Live Shows")
                  navigation.navigate("VideoCategory", {
                    category: "Live Shows",
                  });
              }}
            >
              See All
            </Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color="#A5A5A5"
              style={{ marginTop: moderateScale(4) }}
            />
          </View>
        </View>

        <View
          style={{
            paddingBottom: responsiveHeight(12),
            paddingHorizontal: responsiveWidth(5),
          }}
        >
          {loading ? (
            <ActivityIndicator
              size="large"
              color="#FD0202"
              style={{ marginTop: 20 }}
            />
          ) : content[activeCategory] && content[activeCategory].length > 0 ? (
            content[activeCategory].map((item, index) => (
              <TouchableOpacity
                key={item._id || index}
                onPress={() => {
                  if (item.type === "podcast")
                    navigation.navigate("PodcastPreview", { content: item });
                  else if (item.type === "video")
                    navigation.navigate("VideoPreview", { content: item });
                  else navigation.navigate("MusicPreview", { content: item });
                }}
              >
                <View
                  animation="fadeInUp"
                  duration={800}
                  delay={450 + index * 50}
                  style={styles.songRow}
                >
                  <Image
                    source={
                      item.thumbnailUrl
                        ? { uri: item.thumbnailUrl }
                        : require("../../assets/p1.png")
                    }
                    style={styles.songImage}
                  />
                  <View style={{ flex: 1, marginLeft: moderateScale(10) }}>
                    <Text style={styles.songTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.songArtist} numberOfLines={1}>
                      {item.artistId
                        ? item.artistId.name || "Unknown Artist"
                        : item.artist || "Unknown Artist"}
                    </Text>
                  </View>
                  <Text style={styles.songTime}>{item.duration || "0:00"}</Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={{ textAlign: "center", marginTop: 20, color: "#999" }}>
              No {activeCategory} available.
            </Text>
          )}
        </View>
      </ScrollView>

      <View style={styles.fixedPlayer}>
        <MusicPlayButton />
      </View>
    </View>
  );
};

export default EntertainmentHomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    position: "relative",
  },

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
    borderRadius: moderateScale(50),
    resizeMode: "contain",
  },

  searchBox: {
    marginTop: moderateScale(20),
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(10),
    height: responsiveHeight(5.5),
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#563073",
    borderWidth: 1,
    marginHorizontal: responsiveWidth(5),
  },

  searchInput: { fontSize: moderateScale(14), flex: 1 },

  title: {
    marginTop: moderateScale(18),
    fontSize: moderateScale(19),
    paddingHorizontal: responsiveWidth(5),
    fontFamily: "PlusJakartaSans-Bold",
  },

  cardContainer: {
    flexDirection: "row",
    marginTop: moderateScale(15),
    paddingHorizontal: responsiveWidth(5),
  },

  cardWrapper: { position: "relative", marginRight: moderateScale(20) },

  card: {
    width: responsiveWidth(50),
    height: responsiveHeight(22),
    borderRadius: moderateScale(12),
  },

  cardButton: {
    position: "absolute",
    top: moderateScale(12),
    left: moderateScale(12),
    backgroundColor: "red",
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(20),
  },

  cardButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: moderateScale(12),
  },

  cardText: {
    marginTop: moderateScale(10),
    width: responsiveWidth(50),
    textAlign: "left",
    fontSize: moderateScale(15),
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: moderateScale(7),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(14),
    borderWidth: 1,
    marginRight: moderateScale(10),
  },

  categoryText: { fontSize: moderateScale(14), fontWeight: "600" },

  headingRow: {
    marginTop: moderateScale(20),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
  },

  heading: {
    fontSize: moderateScale(18),
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  seeAllRow: { flexDirection: "row", alignItems: "center" },

  seeAllText: {
    fontSize: moderateScale(12),
    marginRight: 4,
    color: "#A5A5A5",
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  songRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(18),
    paddingHorizontal: responsiveWidth(5),
  },

  songImage: {
    width: responsiveWidth(14),
    height: responsiveWidth(14),
    borderRadius: moderateScale(12),
    resizeMode: "contain",
  },

  songTitle: {
    fontSize: moderateScale(14),
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  songArtist: {
    fontSize: moderateScale(12),
    color: "#A5A5A5",
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  songTime: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#A5A5A5",
  },

  fixedPlayer: {
    position: "absolute",
    bottom: responsiveHeight(1.5),
    alignSelf: "center",
    zIndex: 999,
  },
  quickLinksContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(2),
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
