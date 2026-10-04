import React, { useState, memo, useEffect } from "react";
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

const PlaylistScreen = () => {
  const navigation = useNavigation();

  const [featuredData, setFeaturedData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/entertainment/content`);
      const data = await resp.json();
      if (resp.ok && data.data) {
        setFeaturedData(data.data.slice(0, 10));
      }
    } catch (e) {
      console.log("Error fetching playlists:", e);
    } finally {
      setLoading(false);
    }
  };

  const iconSection = [
    {
      id: 1,
      icon: "add",
      text: "Add New Playlist",
      bg: "#FFE5E5",
      screen: "AddNewPlaylist",
    },
  ];

  const RenderSong = memo(({ item, index }) => {
    return (
      <TouchableOpacity
        onPress={() => navigation.navigate("MusicPreview", { content: item })}
        style={styles.newSongBox}
      >
        <View animation="fadeInUp" duration={600} delay={400 + index * 50}>
          <Image
            source={
              item.thumbnailUrl
                ? { uri: item.thumbnailUrl }
                : require("../../assets/music1.png")
            }
            style={styles.newSongImage}
          />
          <Text style={styles.newSongTitle} numberOfLines={2}>
            {item.title}
          </Text>
        </View>
      </TouchableOpacity>
    );
  });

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
          <Text style={styles.heading}>Your Collections</Text>
        </View>

        {/* REFACTORED 2-COLUMN LIST (FIXED NESTING) */}
        <View style={styles.collectionGrid}>
          {featuredData.map((item, index) => (
            <RenderSong key={item._id || index} item={item} index={index} />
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

export default PlaylistScreen;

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
    justifyContent: "flex-start",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
  },

  heading: {
    fontSize: moderateScale(18),
    fontFamily: "PlusJakartaSans-SemiBold",
  },
  collectionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(6.5),
    paddingTop: moderateScale(15),
    paddingBottom: responsiveHeight(13),
  },
  newSongBox: {
    width: responsiveWidth(40),
    alignItems: "center",
    marginBottom: moderateScale(20),
  },

  newSongImage: {
    width: responsiveWidth(43),
    height: responsiveWidth(43),
    borderRadius: 5,
  },

  newSongTitle: {
    fontSize: moderateScale(10),
    marginTop: moderateScale(8),
    textAlign: "center",
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  fixedPlayer: {
    position: "absolute",
    bottom: responsiveHeight(1.5),
    alignSelf: "center",
    zIndex: 999,
  },
});
