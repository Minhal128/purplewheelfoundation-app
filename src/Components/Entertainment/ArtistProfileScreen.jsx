import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { useNavigation, useRoute } from "@react-navigation/native";
import { BASE_URL } from "../../config/api";

import MusicPlayButton from "../../Components/Entertainment/MusicPlayButton";

// Animatable Import Added
import * as Animatable from "react-native-animatable";

const ArtistProfileScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const initialArtist =
    route.params && route.params.artist ? route.params.artist : {};

  const [artist, setArtist] = useState(initialArtist);
  const [tracks, setTracks] = useState([]);
  const [albums, setAlbums] = useState([
    {
      title: "Nebula Mix",
      year: "2024",
      img: require("../../assets/albumprofile.png"),
    },
  ]); // Albums still semi-hardcoded as backend lacks Album model

  useEffect(() => {
    if (artist._id) {
      fetchArtistDetails();
    }
  }, [artist._id]);

  const fetchArtistDetails = async () => {
    try {
      const resp = await fetch(
        `${BASE_URL}/entertainment/artists/${artist._id}`,
      );
      const data = await resp.json();
      if (resp.ok && data.data) {
        setArtist(data.data.artist);
        setTracks(data.data.content);
      }
    } catch (e) {
      console.log("Error fetching artist details:", e);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: responsiveHeight(10) }}
      >
        <View animation="fadeInDown" duration={900}>
          <ImageBackground
            source={require("../../assets/coverimg.png")}
            style={styles.coverArea}
          >
            {/* TOP BUTTONS */}
            <View style={styles.topButtons}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <View style={styles.iconBg}>
                  <Ionicons
                    name="arrow-back"
                    size={moderateScale(18)}
                    color="#fff"
                  />
                </View>
              </TouchableOpacity>

              <View style={styles.iconBg}>
                <Ionicons name="search" size={moderateScale(18)} color="#fff" />
              </View>
            </View>

            {/* PROFILE IMAGE */}
            <Image
              source={
                artist.profileImage
                  ? { uri: artist.profileImage }
                  : require("../../assets/profileimg.png")
              }
              style={styles.profileImg}
            />

            {/* ARTIST NAME */}
            <Text style={styles.artistName}>
              {artist.name || "Unknown Artist"}
            </Text>

            {/* BUTTONS */}
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.followBtn}>
                <Text style={styles.followText}>Follow</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shuffleBtn}>
                <Ionicons name="play" size={moderateScale(16)} color="#fff" />
                <Text style={styles.shuffleText}>Shuffle</Text>
              </TouchableOpacity>
            </View>
          </ImageBackground>
        </View>

        {/* RED LINE */}
        <View style={styles.redLine} />

        {/* BIO SECTION */}
        {artist.bio ? (
          <View
            animation="fadeInUp"
            duration={700}
            style={{ paddingHorizontal: 20, marginTop: 15 }}
          >
            <Text style={{ fontSize: 13, color: "#666", lineHeight: 20 }}>
              {artist.bio}
            </Text>
          </View>
        ) : null}

        {/* POPULAR TRACKS */}
        <Text style={styles.sectionTitle}>Tracks</Text>

        <View style={{ marginTop: moderateScale(10) }}>
          {tracks.length > 0 ? (
            tracks.map((item, index) => (
              <TouchableOpacity
                key={item._id || index}
                onPress={() =>
                  navigation.navigate("MusicPreview", { content: item })
                }
              >
                <View
                  animation="fadeInUp"
                  duration={700}
                  delay={index * 120}
                  style={styles.trackRow}
                >
                  <Image
                    source={
                      item.thumbnailUrl
                        ? { uri: item.thumbnailUrl }
                        : require("../../assets/musicsecond.png")
                    }
                    style={styles.trackImg}
                  />

                  <View style={{ flex: 1, marginLeft: moderateScale(12) }}>
                    <Text style={styles.trackTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.trackArtist} numberOfLines={1}>
                      {item.artist}
                    </Text>
                  </View>

                  <Text style={styles.trackDuration}>{item.duration}</Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text
              style={{ textAlign: "center", marginTop: 10, color: "#A5A5A5" }}
            >
              No tracks found
            </Text>
          )}
        </View>
      </ScrollView>

      <View animation="slideInUp" duration={900} style={styles.fixedPlayer}>
        <MusicPlayButton />
      </View>
    </View>
  );
};

export default ArtistProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  coverArea: {
    width: "100%",
    height: responsiveHeight(42),
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: responsiveHeight(3),
  },

  topButtons: {
    position: "absolute",
    top: responsiveHeight(6),
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: moderateScale(20),
  },

  iconBg: {
    backgroundColor: "rgba(74, 74, 74, 0.43)",
    padding: moderateScale(8),
    borderRadius: 50,
  },

  profileImg: {
    width: responsiveWidth(24),
    height: responsiveWidth(24),
    borderRadius: responsiveWidth(13),
    marginBottom: moderateScale(6),
  },

  artistName: {
    fontSize: moderateScale(22),
    color: "#fff",
    fontWeight: "700",
  },

  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(6),
  },

  statNumber: {
    color: "#fff",
    fontSize: moderateScale(14),
    fontWeight: "500",
  },

  statLabel: {
    color: "#dddddd",
    fontSize: moderateScale(12),
    fontWeight: "400",
  },

  statLabel2: {
    color: "#cccccc",
    fontSize: moderateScale(12),
    fontWeight: "500",
  },

  btnRow: {
    flexDirection: "row",
    marginTop: moderateScale(12),
    marginBottom: moderateScale(12),
  },

  followBtn: {
    borderWidth: 1,
    borderColor: "#fff",
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(34),
    borderRadius: moderateScale(12),
    marginRight: moderateScale(10),
  },

  followText: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#fff",
  },

  shuffleBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FD0202",
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(25),
    borderRadius: moderateScale(12),
  },

  shuffleText: {
    color: "#fff",
    fontSize: moderateScale(14),
    marginLeft: moderateScale(6),
    fontWeight: "600",
  },

  redLine: {
    width: "100%",
    height: moderateScale(5),
    backgroundColor: "#FD0202",
  },

  sectionTitle: {
    fontSize: moderateScale(19),
    fontFamily: "PlusJakartaSans-Bold",
    marginTop: moderateScale(20),
    paddingHorizontal: moderateScale(20),
    marginBottom: moderateScale(10),
  },

  trackRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: moderateScale(20),
    marginBottom: moderateScale(18),
  },

  trackImg: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: moderateScale(10),
  },

  trackTitle: {
    fontSize: moderateScale(14.5),
    fontFamily: "PlusJakartaSans-Bold",
  },

  trackArtist: {
    fontSize: moderateScale(12),
    color: "#A5A5A5",
    marginTop: moderateScale(2),
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  trackDuration: {
    fontSize: moderateScale(12),
    color: "#121212",
    fontWeight: "400",
  },

  albumRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: moderateScale(20),
    marginTop: moderateScale(15),
  },

  albumCard: {
    width: "46%",
  },

  albumImg: {
    width: "100%",
    height: responsiveHeight(18),
    borderRadius: moderateScale(20),
  },

  albumTitle: {
    fontSize: moderateScale(15),
    fontFamily: "PlusJakartaSans-Bold",
    marginTop: moderateScale(8),
    color: "#121212",
  },

  albumYear: {
    fontSize: moderateScale(12),
    color: "#A5A5A5",
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  fixedPlayer: {
    position: "absolute",
    bottom: responsiveHeight(1.5),
    alignSelf: "center",
    zIndex: 999,
  },
});
