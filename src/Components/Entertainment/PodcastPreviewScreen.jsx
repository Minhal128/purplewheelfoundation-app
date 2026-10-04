import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";
import { BASE_URL } from "../../config/api";
import { usePlayer } from "../../context/PlayerContext";

const PodcastPreviewScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const content =
    route.params && route.params.content ? route.params.content : {};
  const { playNewTrack } = usePlayer();

  const [isPlaying, setIsPlaying] = useState(true);
  const [progress] = useState(0.4);
  const [activeTab, setActiveTab] = useState("comments");
  const [showAbout, setShowAbout] = useState(false);
  const [moreFromCreator, setMoreFromCreator] = useState([]);

  useEffect(() => {
    fetchMoreFrom();
  }, [content]);

  const fetchMoreFrom = async () => {
    try {
      const resp = await fetch(
        `${BASE_URL}/entertainment/content?category=Podcast`,
      );
      const data = await resp.json();
      if (resp.ok && data.data) {
        // Filter out current content and take 3 items
        setMoreFromCreator(
          data.data.filter((item) => item._id !== content._id).slice(0, 3),
        );
      }
    } catch (e) {
      console.log("Error fetching more from creator:", e);
    }
  };

  const commentsList = [
    {
      id: 1,
      name: "J_Drums:This drop is absolutely wild, need more!",
      time: "1 day ago",
      image: require("../../assets/user.png"),
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.headerImgWrapper}>
        <Image
          source={
            content.thumbnailUrl
              ? { uri: content.thumbnailUrl }
              : require("../../assets/podcastimg.png")
          }
          style={styles.headerImage}
        />

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* TITLE */}
      <View animation="fadeInUp" duration={600} style={styles.titleIconsRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {content.title || "Unknown Title"}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            Host:{" "}
            {content.artistId && content.artistId.name
              ? content.artistId.name
              : content.artist || "Unknown Artist"}
          </Text>
        </View>

        <View style={styles.iconsRow}>
          <Ionicons name="bookmark" size={20} color="#5A545E" />
          <Ionicons name="heart" size={20} color="#5A545E" />
          <Ionicons name="share-social" size={20} color="#5A545E" />
          <Ionicons name="ellipsis-horizontal" size={20} color="#5A545E" />
        </View>
      </View>

      {/* PROGRESS BAR */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <View
            style={[styles.progressActive, { width: `${progress * 100}%` }]}
          />
          <View style={[styles.progressDot, { left: `${progress * 100}%` }]} />
        </View>

        <View style={styles.timeRow}>
          <Text style={styles.timeText}>1:25</Text>
          <Text style={styles.timeText}>{content.duration || "3:15"}</Text>
        </View>
      </View>

      {/* CONTROLS */}
      <View style={styles.controlsRow}>
        <Ionicons name="play-skip-back" size={25} color="#FD0202" />

        <TouchableOpacity
          onPress={() => {
            playNewTrack(content);
            setIsPlaying(!isPlaying);
          }}
          style={styles.playButton}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={32}
            color="#fff"
          />
        </TouchableOpacity>

        <Ionicons name="play-skip-forward" size={25} color="#FD0202" />
      </View>

      {/* CHAPTERS (Reusing upNext mapping for dynamic content) */}
      <View style={styles.sectionHeader}>
        <Text style={styles.upNextHeading}>Recent Episodes</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("PodcastCategory")}
        >
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>

      {moreFromCreator.map((item, i) => (
        <TouchableOpacity
          key={item._id || i}
          onPress={() => navigation.push("PodcastPreview", { content: item })}
        >
          <View
            animation="fadeInUp"
            delay={200 * i}
            duration={600}
            style={styles.upNextRow}
          >
            <View>
              <Image
                source={
                  item.thumbnailUrl
                    ? { uri: item.thumbnailUrl }
                    : require("../../assets/upnext.png")
                }
                style={styles.upNextImg}
              />

              <View style={styles.playOnImage}>
                <Ionicons name="play" size={16} color="#fff" />
              </View>
            </View>

            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.upNextTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.upNextArtist} numberOfLines={1}>
                {item.artistId && item.artistId.name
                  ? item.artistId.name
                  : item.artist || "Unknown"}
              </Text>
            </View>

            <Text style={styles.upNextTime}>{item.duration || "0:00"}</Text>
          </View>
        </TouchableOpacity>
      ))}

      {/* TABS */}
      <View style={styles.bottomTabs}>
        <TouchableOpacity
          style={activeTab === "comments" ? styles.redTab : styles.whiteTab}
          onPress={() => setActiveTab("comments")}
        >
          <Text
            style={
              activeTab === "comments" ? styles.tabTextWhite : styles.tabTextRed
            }
          >
            Comments
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={activeTab === "info" ? styles.redTab : styles.whiteTab}
          onPress={() => setActiveTab("info")}
        >
          <Text
            style={
              activeTab === "info" ? styles.tabTextWhite : styles.tabTextRed
            }
          >
            Info
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={activeTab === "tracks" ? styles.redTab : styles.whiteTab}
          onPress={() => setActiveTab("tracks")}
        >
          <Text
            style={
              activeTab === "tracks" ? styles.tabTextWhite : styles.tabTextRed
            }
          >
            More From Creator
          </Text>
        </TouchableOpacity>
      </View>

      {/* COMMENTS TAB */}
      {activeTab === "comments" && (
        <View animation="fadeIn" duration={600}>
          <Text style={styles.commentsHeading}>Comments (45)</Text>

          <View style={styles.commentInputWrapper}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>AS</Text>
            </View>

            <View style={{ flex: 1, marginLeft: 10 }}>
              <TextInput
                placeholder="Tell Us What You Think"
                placeholderTextColor="black"
                style={styles.commentInput}
              />
            </View>
          </View>

          {commentsList.map((item, i) => (
            <View
              key={item.id}
              animation="fadeInUp"
              delay={150 * i}
              duration={600}
              style={styles.commentRow}
            >
              <Image source={item.image} style={styles.commentUserImg} />

              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.commentUserName}>{item.name}</Text>
                <Text style={styles.commentTime}>{item.time}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* INFO TAB */}
      {activeTab === "info" && (
        <View
          animation="fadeIn"
          duration={600}
          style={{ paddingHorizontal: 22, marginTop: 20 }}
        >
          <TouchableOpacity
            onPress={() => setShowAbout(!showAbout)}
            style={styles.dropdownHeader}
          >
            <Text style={styles.dropdownTitle}>About This Track</Text>
            <Ionicons
              name={showAbout ? "chevron-up" : "chevron-down"}
              size={18}
              color="#A5A5A5"
            />
          </TouchableOpacity>

          {showAbout && (
            <Text style={styles.dropdownText}>
              {content.description ||
                "A deep dive into synth wave aesthetics, blending heavy basslines with ethereal melodies—representing a new sonic direction."}
            </Text>
          )}
        </View>
      )}

      {/* TRACKS TAB */}
      {activeTab === "tracks" && (
        <View
          animation="fadeIn"
          duration={600}
          style={{ paddingHorizontal: 22, marginTop: 20 }}
        >
          <Text style={styles.moreFrom}>
            More from{" "}
            {content.artistId && content.artistId.name
              ? content.artistId.name
              : content.artist || "Unknown"}
          </Text>

          {moreFromCreator.map((item, i) => (
            <TouchableOpacity
              key={item._id || i}
              onPress={() =>
                navigation.push("PodcastPreview", { content: item })
              }
            >
              <View
                animation="fadeInUp"
                delay={150 * i}
                duration={600}
                style={[styles.upNextRowBottom, { marginTop: 14 }]}
              >
                <Image
                  source={
                    item.thumbnailUrl
                      ? { uri: item.thumbnailUrl }
                      : require("../../assets/upnext.png")
                  }
                  style={styles.upNextImg}
                />

                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.upNextTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.upNextArtist} numberOfLines={1}>
                    {item.artistId && item.artistId.name
                      ? item.artistId.name
                      : item.artist || "Unknown"}
                  </Text>
                </View>

                <Text style={styles.upNextTime}>{item.duration || "0:00"}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={{ height: responsiveHeight(10) }} />
    </ScrollView>
  );
};

export default PodcastPreviewScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  headerImgWrapper: {
    width: "100%",
    alignItems: "center",
    marginTop: moderateScale(60),
    marginBottom: moderateScale(22),
  },

  headerImage: {
    width: responsiveWidth(88),
    height: responsiveHeight(28),
    borderRadius: moderateScale(30),
    alignSelf: "center",
  },

  backBtn: {
    position: "absolute",
    top: 12,
    left: 38,
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 8,
    borderRadius: 30,
  },

  titleIconsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingHorizontal: 22,
  },

  songTitle: { fontSize: moderateScale(16), fontWeight: "600" },
  songArtist: { fontSize: 13, color: "#ABABAB" },

  iconsRow: {
    flexDirection: "row",
    width: 120,
    justifyContent: "space-between",
  },

  progressContainer: { marginTop: 25, paddingHorizontal: 22 },
  progressBackground: {
    height: 8,
    backgroundColor: "#ABABAB",
    borderRadius: 10,
  },
  progressActive: { height: "100%", backgroundColor: "red" },
  progressDot: {
    position: "absolute",
    width: 15,
    height: 15,
    borderRadius: 50,
    backgroundColor: "red",
    top: -4,
    marginLeft: -7,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  timeText: { fontSize: 10, color: "#121212" },

  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 80,
    marginVertical: 20,
    alignItems: "center",
  },
  playButton: {
    width: responsiveWidth(20),
    height: responsiveWidth(20),
    borderRadius: 100,
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
  },

  sectionHeader: {
    marginTop: 20,
    paddingHorizontal: 22,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  upNextHeading: {
    fontSize: moderateScale(20),
    fontFamily: "PlusJakartaSans-Bold",
  },
  seeAll: {
    fontSize: 13,
    color: "#121212",
    fontFamily: "PlusJakartaSans-Bold",
    marginTop: moderateScale(10),
  },

  upNextRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    paddingHorizontal: 18,
  },
  upNextRowBottom: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
  },
  upNextImg: {
    width: responsiveWidth(14),
    height: responsiveWidth(14),
    borderRadius: 12,
  },

  playOnImage: {
    position: "absolute",
    width: 28,
    height: 28,
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    top: "50%",
    left: "50%",
    transform: [{ translateX: -14 }, { translateY: -14 }],
  },

  upNextTitle: { fontSize: 14, fontWeight: "700" },
  upNextArtist: { fontSize: 11, color: "#A5A5A5" },
  upNextTime: { fontSize: 10, color: "#121212" },

  bottomTabs: {
    flexDirection: "row",
    marginTop: 24,
    paddingHorizontal: 22,
    gap: 10,
  },
  redTab: {
    backgroundColor: "red",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  whiteTab: {
    borderWidth: 1,
    borderColor: "red",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  tabTextWhite: { color: "#fff", fontWeight: "700" },
  tabTextRed: { color: "red", fontWeight: "700" },

  commentsHeading: {
    marginTop: 26,
    paddingHorizontal: 22,
    fontSize: 16,
    fontWeight: "700",
  },
  commentInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 22,
    marginTop: 12,
    borderColor: "#848484",
    borderWidth: 1,
    padding: 10,
    borderRadius: 14,
  },
  avatarCircle: {
    width: responsiveWidth(9),
    height: responsiveWidth(9),
    borderRadius: 40,
    backgroundColor: "#B85BFF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { fontSize: 12, fontWeight: "700" },
  commentInput: { fontSize: 13 },

  commentRow: { flexDirection: "row", marginTop: 18, paddingHorizontal: 22 },
  commentUserImg: { width: 40, height: 40, borderRadius: 40 },
  commentUserName: { fontSize: 14, fontWeight: "700" },
  commentTime: { fontSize: 11, color: "#121212" },

  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  dropdownTitle: { fontSize: 16, color: "#FD0202", fontWeight: "700" },
  dropdownText: { fontSize: 14, color: "#444", marginTop: 10, lineHeight: 20 },

  moreFrom: { fontSize: 16, fontWeight: "700", color: "#FD0202" },
});
