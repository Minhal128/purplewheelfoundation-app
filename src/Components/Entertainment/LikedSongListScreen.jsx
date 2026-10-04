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
import { FontAwesome } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import MusicPlayButton from "../../Components/Entertainment/MusicPlayButton";
import { useNavigation } from "@react-navigation/native";
import { BASE_URL } from "../../config/api";

const LikedSonglistScreen = () => {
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
        // In a real app we'd filter for liked songs, but for now we show dynamic library
        setFeaturedData(data.data.slice(0, 15));
      }
    } catch (e) {
      console.log("Error fetching liked songs:", e);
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

        {/* HEADING */}
        <View
          animation="fadeInUp"
          duration={800}
          delay={350}
          style={styles.headingRow}
        >
          <Text style={styles.heading}>You Might Like</Text>
        </View>

        {/* SONG LIST */}
        <View style={{ paddingBottom: responsiveHeight(12) }}>
          {featuredData.map((item, index) => (
            <TouchableOpacity
              key={item._id || index}
              onPress={() =>
                navigation.navigate("MusicPreview", { content: item })
              }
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

                <FontAwesome
                  name="heart"
                  size={12}
                  color="#FD0202"
                  style={{ marginRight: moderateScale(20) }}
                />

                {/* TIME */}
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

export default LikedSonglistScreen;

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

  searchInput: {
    fontSize: moderateScale(14),
    flex: 1,
  },

  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
    marginTop: moderateScale(15),
  },

  heading: {
    fontSize: moderateScale(18),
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
