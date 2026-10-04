import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation, useRoute } from "@react-navigation/native";

import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";

const AlbumScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { album } = route.params || {};
  const tracks = route.params?.tracks || [
    {
      title: "Bye Bye",
      artist: "Stardust",
      duration: "2:09",
      img: require("../../assets/musicsecond.png"),
    },
  ]; // Fallback if no tracks passed

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TOP COVER AREA */}
        <ImageBackground
          source={
            album?.img ? album.img : require("../../assets/albumcover.png")
          }
          style={styles.coverImage}
          imageStyle={{ resizeMode: "cover" }}
        >
          {/* BACK BUTTON */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={moderateScale(20)} color="#fff" />
          </TouchableOpacity>

          {/* ALBUM CENTER IMAGE */}
          <Image
            animation="fadeInDown"
            duration={900}
            source={
              album?.img ? album.img : require("../../assets/albumprofile.png")
            }
            style={styles.albumArt}
          />

          {/* TITLE */}
          <Text animation="fadeInUp" duration={900} style={styles.albumTitle}>
            {album?.title || "Unknown Album"}
          </Text>

          {/* ARTIST NAME */}
          <Text style={styles.artistName}>
            By {album?.artist || "Unknown Artist"}
          </Text>

          {/* META INFO */}
          <Text style={styles.metaInfo}>
            Album • {album?.year || "2024"} • {tracks.length} Tracks
          </Text>
        </ImageBackground>

        {/* CONTENT CARD SECTION */}
        <View animation="fadeInUp" duration={900} style={styles.bottomCard}>
          <Text style={styles.tracklistTitle}>Tracklist</Text>

          {tracks.map((item, index) => (
            <TouchableOpacity
              key={item._id || index}
              onPress={() =>
                navigation.navigate("MusicPreview", { content: item })
              }
            >
              <View style={styles.trackRow}>
                <Image
                  source={
                    item.thumbnailUrl
                      ? { uri: item.thumbnailUrl }
                      : item.img || require("../../assets/musicsecond.png")
                  }
                  style={styles.trackImg}
                />

                <View style={{ flex: 1, marginLeft: moderateScale(10) }}>
                  <Text style={styles.trackTitle}>{item.title}</Text>
                  <Text style={styles.trackArtist}>{item.artist}</Text>
                </View>

                <Text style={styles.trackDuration}>{item.duration}</Text>
              </View>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.playAlbumBtn}>
            <Ionicons
              name="play"
              size={moderateScale(20)}
              color="#fff"
              style={{ marginRight: moderateScale(6) }}
            />
            <Text style={styles.playAlbumText}>Play Album</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default AlbumScreen;

const styles = StyleSheet.create({
  coverImage: {
    width: "100%",
    height: responsiveHeight(41),
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: responsiveHeight(5),

    borderBottomLeftRadius: moderateScale(20),
    borderBottomRightRadius: moderateScale(20),
    overflow: "hidden",

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 20,

    position: "relative",
    zIndex: 2,
  },

  backBtn: {
    position: "absolute",
    top: responsiveHeight(6),
    left: moderateScale(18),
    backgroundColor: "rgba(74, 74, 74, 0.43)",
    padding: moderateScale(7),
    borderRadius: 50,
  },

  albumArt: {
    width: responsiveWidth(30),
    height: responsiveWidth(30),
    borderRadius: moderateScale(20),
    marginBottom: moderateScale(6),
  },

  albumTitle: {
    fontSize: moderateScale(22),
    color: "#fff",
    fontFamily: "PlusJakartaSans-Bold",
  },

  artistName: {
    fontSize: moderateScale(14),
    color: "#e6e6e6",
    marginTop: moderateScale(4),
  },

  metaInfo: {
    color: "#A5A5A5",
    fontSize: moderateScale(12),
    marginTop: moderateScale(4),
  },

  showTag: {
    position: "absolute",
    bottom: moderateScale(10),
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(20),
  },

  showTagText: {
    color: "#fff",
    fontSize: moderateScale(13.5),
    fontFamily: "PlusJakartaSans-Bold",
  },

  bottomCard: {
    width: "100%",
    backgroundColor: "#fff",
    paddingTop: moderateScale(50),
    paddingHorizontal: moderateScale(20),
    paddingBottom: responsiveHeight(5),
    marginTop: -responsiveHeight(4),

    zIndex: 1,
  },

  tracklistTitle: {
    fontSize: moderateScale(18),
    marginBottom: moderateScale(15),
    fontFamily: "PlusJakartaSans-Bold",
  },

  trackRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: moderateScale(18),
  },

  trackImg: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: moderateScale(10),
    resizeMode: "contain",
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
    fontSize: moderateScale(10),
    color: "#111",
  },

  playAlbumBtn: {
    flexDirection: "row",
    backgroundColor: "#FD0202",
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: moderateScale(13),
    borderRadius: moderateScale(14),
    marginTop: moderateScale(10),
  },

  playAlbumText: {
    color: "#fff",
    fontSize: moderateScale(14.5),
    fontWeight: "700",
  },
});
