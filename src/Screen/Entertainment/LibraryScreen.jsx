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

const LibraryScreen = () => {
  const navigation = useNavigation();
  const [recentData, setRecentData] = useState([]);

  useEffect(() => {
    fetchRecent();
  }, []);

  const fetchRecent = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/entertainment/content`);
      const data = await resp.json();
      if (resp.ok && data.data) {
        setRecentData(data.data.slice(0, 10)); // Take 10 for recently played
      }
    } catch (e) {
      console.log("Error fetching library:", e);
    }
  };

  // Mocks removed

  const iconSection = [
    {
      id: 1,
      icon: "add",
      text: "Playlists",
      bg: "#FFE5E5",
      screen: "Playlist",
    },
    {
      id: 2,
      icon: "heart-outline",
      text: "Your Liked Songs",
      bg: "#E5F2FF",
      screen: "LikedSong",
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
            placeholder="Search In Library"
            placeholderTextColor="black"
            style={styles.searchInput}
          />
        </View>

        {/* ICON SECTION */}
        <View style={{ marginTop: moderateScale(20) }}>
          {iconSection.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.7}
              onPress={() => navigation.navigate(item.screen)}
            >
              <View
                animation="fadeInUp"
                delay={150 + index * 80}
                style={styles.iconRow}
              >
                <View style={styles.iconCircle}>
                  <Ionicons name={item.icon} size={22} color="#000" />
                </View>

                <Text style={styles.iconText}>{item.text}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* HEADING */}
        <View
          animation="fadeInUp"
          duration={800}
          delay={350}
          style={styles.headingRow}
        >
          <Text style={styles.heading}>Recently Played</Text>
          <View style={styles.seeAllRow}>
            <Text style={styles.seeAllText}>See All</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color="#A5A5A5"
              style={{ marginTop: moderateScale(4) }}
            />
          </View>
        </View>

        {/* SONG LIST */}
        <View style={{ paddingBottom: responsiveHeight(12) }}>
          {recentData.map((item, index) => (
            <TouchableOpacity
              key={item._id || index}
              onPress={() =>
                navigation.navigate("MusicPreview", { content: item })
              }
            >
              <View
                animation="fadeInUp"
                duration={800}
                delay={200 + index * 50}
                style={styles.songRow}
              >
                <Image
                  source={
                    item.thumbnailUrl
                      ? { uri: item.thumbnailUrl }
                      : require("../../assets/home1.png")
                  }
                  style={styles.songImage}
                />
                <View style={{ flex: 1, marginLeft: moderateScale(10) }}>
                  <Text style={styles.songTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.songArtist} numberOfLines={1}>
                    {item.artistId
                      ? item.artistId.name || "Unknown"
                      : "Unknown"}
                  </Text>
                </View>
                <Text style={styles.songTime}>{item.duration || "0:00"}</Text>
              </View>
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

export default LibraryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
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

  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: moderateScale(18),
    paddingHorizontal: responsiveWidth(5),
  },

  iconCircle: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: moderateScale(60),
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#121212",
    borderWidth: 1,
  },

  iconText: {
    fontSize: moderateScale(16),
    marginLeft: moderateScale(12),
    fontFamily: "PlusJakartaSans-Bold",
  },

  headingRow: {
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
});
