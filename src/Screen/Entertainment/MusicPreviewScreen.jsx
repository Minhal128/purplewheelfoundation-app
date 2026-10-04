import React, { useRef, useState, useEffect, memo, useCallback } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  FlatList,
  Animated,
  Dimensions,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { useNavigation, useRoute } from "@react-navigation/native";
import { BASE_URL } from "../../config/api";

import * as Animatable from "react-native-animatable";
import { usePlayer } from "../../context/PlayerContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const CarouselItem = memo(({ item, animatedStyle }) => {
  return (
    <View style={styles.carouselItemWrapper}>
      <View style={[styles.carouselCard, animatedStyle]}>
        <Image source={item.image} style={styles.carouselImage} />
      </View>
    </View>
  );
});

const MusicPreviewScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const content =
    route.params && route.params.content ? route.params.content : {};
  const { playNewTrack, isPlaying: isGlobalPlaying, togglePlay } = usePlayer();

  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0.4);
  const [activeTab, setActiveTab] = useState("comments");
  const [showAbout, setShowAbout] = useState(false);
  const [upNextSongs, setUpNextSongs] = useState([]);

  useEffect(() => {
    fetchUpNext();
    // When entering the screen, if this is a new track, we could auto-play
    // For now, let's just make sure the play button works
  }, []);

  const fetchUpNext = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/entertainment/content`);
      const data = await resp.json();
      if (resp.ok && data.data) {
        setUpNextSongs(data.data.slice(0, 5));
      }
    } catch (e) {
      console.log("Error fetching up next:", e);
    }
  };

  // Use the content thumbnail if available, otherwise fallback
  const carouselData = [
    {
      id: "c1",
      image: content.thumbnailUrl
        ? { uri: content.thumbnailUrl }
        : require("../../assets/upnext.png"),
    },
    {
      id: "c2",
      image: content.thumbnailUrl
        ? { uri: content.thumbnailUrl }
        : require("../../assets/upnext.png"),
    },
    {
      id: "c3",
      image: content.thumbnailUrl
        ? { uri: content.thumbnailUrl }
        : require("../../assets/upnext.png"),
    },
  ];

  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const isCarouselInitialized = useRef(false);

  const SPACING = useRef(moderateScale(24)).current;
  const ITEM_WIDTH = useRef(responsiveWidth(55)).current;
  const SNAP_WIDTH = useRef(ITEM_WIDTH + SPACING).current;
  const sidePadding = useRef((SCREEN_WIDTH - ITEM_WIDTH) / 2).current;

  const AnimatedFlatList = useRef(
    Animated.createAnimatedComponent(FlatList),
  ).current;

  useEffect(() => {
    if (!isCarouselInitialized.current && flatListRef.current) {
      isCarouselInitialized.current = true;
      setTimeout(() => {
        if (flatListRef.current) {
          flatListRef.current.scrollToOffset({
            offset: SNAP_WIDTH,
            animated: false,
          });
        }
      }, 100);
    }
  }, []);

  const renderCarouselItem = useCallback(
    ({ item, index }) => {
      const inputRange = [
        (index - 1) * SNAP_WIDTH,
        index * SNAP_WIDTH,
        (index + 1) * SNAP_WIDTH,
      ];

      const scale = scrollX.interpolate({
        inputRange,
        outputRange: [0.88, 1.1, 0.88],
        extrapolate: "clamp",
      });

      const animatedStyle = {
        transform: [{ scale }],
      };

      return <CarouselItem item={item} animatedStyle={animatedStyle} />;
    },
    [scrollX, SNAP_WIDTH],
  );

  const handlePlayPause = useCallback(() => {
    playNewTrack(content);
    setIsPlaying((prev) => !prev);
  }, [content, playNewTrack]);

  const commentsList = useRef([
    {
      id: 1,
      name: "Fan1: This drop is absolutely wild, need more!",
      time: "1 day ago",
      image: require("../../assets/user.png"),
    },
    {
      id: 2,
      name: "Fan2: Best track of the year.",
      time: "2 days ago",
      image: require("../../assets/user.png"),
    },
  ]).current;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View animation="fadeInDown" duration={600} style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back-outline"
            size={20}
            style={{ marginLeft: moderateScale(10) }}
            color="#A5A5A5"
          />
        </TouchableOpacity>

        <Image
          source={require("../../assets/first.png")}
          style={styles.headerLogo}
        />
      </View>

      {/* CAROUSEL */}
      <View style={styles.carouselWrapper}>
        <AnimatedFlatList
          ref={flatListRef}
          data={carouselData}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={SNAP_WIDTH}
          decelerationRate="fast"
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: sidePadding }}
          initialScrollIndex={1} // Start at second item
          getItemLayout={(data, index) => ({
            length: SNAP_WIDTH,
            offset: SNAP_WIDTH * index,
            index,
          })}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: true },
          )}
          scrollEventThrottle={16}
          renderItem={renderCarouselItem}
        />
      </View>

      {/* TITLE + ICON ROW */}
      <View
        animation="fadeInUp"
        duration={600}
        delay={200}
        style={styles.titleIconsRow}
      >
        <View style={styles.textBlock}>
          <Text style={styles.songTitle}>
            {content.title || "Unknown Title"}
          </Text>
          <Text style={styles.songArtist}>
            {content.artistId && content.artistId.name
              ? content.artistId.name
              : content.artist || "Unknown Artist"}
          </Text>
        </View>

        <View style={styles.iconsRow}>
          <Ionicons name="bookmark" size={20} color="#ABABAB" />
          <Ionicons name="heart" size={20} color="#ABABAB" />
          <Ionicons name="share-social" size={20} color="#ABABAB" />
          <Ionicons name="ellipsis-horizontal" size={20} color="#ABABAB" />
        </View>
      </View>

      {/* PROGRESS BAR */}
      <View
        animation="fadeIn"
        duration={500}
        delay={300}
        style={styles.progressContainer}
      >
        <View style={styles.progressBackground}>
          <View
            style={[styles.progressActive, { width: `${progress * 100}%` }]}
          />
          <View style={[styles.progressDot, { left: `${progress * 100}%` }]} />
        </View>

        <View style={styles.timeRow}>
          <Text style={styles.timeText}>1:25</Text>
          <Text style={styles.timeText}>3:15</Text>
        </View>
      </View>

      {/* CONTROLS */}
      <View
        animation="fadeInUp"
        duration={700}
        delay={350}
        style={styles.controlsRow}
      >
        <Ionicons name="shuffle-outline" size={22} color="#ABABAB" />
        <Ionicons name="play-skip-back" size={25} color="#FD0202" />

        <TouchableOpacity
          onPress={handlePlayPause}
          style={styles.playButton}
          activeOpacity={0.8}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={32}
            color="#fff"
          />
        </TouchableOpacity>

        <Ionicons name="play-skip-forward" size={25} color="#FD0202" />
        <Ionicons name="repeat-outline" size={22} color="#ABABAB" />
      </View>

      {/* BUY BUTTON */}
      <View animation="fadeInUp" duration={650} delay={400}>
        <TouchableOpacity style={styles.buyBtn}>
          <Image
            source={require("../../assets/buybutton.png")}
            style={styles.buyIcon}
          />
          <Text style={styles.buyBtnText}>Buy Ticket</Text>
        </TouchableOpacity>
      </View>

      {/* UP NEXT */}
      <Text style={styles.upNextHeading}>Up Next</Text>

      {upNextSongs.map((item, i) => (
        <TouchableOpacity
          key={item._id || i}
          onPress={() => navigation.push("MusicPreview", { content: item })}
        >
          <View
            animation="fadeInUp"
            delay={100 * i}
            duration={600}
            style={styles.upNextRow}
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
                {item.artistId ? item.artistId.name || "Unknown" : "Unknown"}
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
            More From Artist
          </Text>
        </TouchableOpacity>
      </View>

      {/* COMMENTS */}
      {activeTab === "comments" && (
        <View animation="fadeIn" duration={600}>
          <Text style={styles.commentsHeading}>Comments (45)</Text>

          <View style={styles.commentInputWrapper}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>AS</Text>
            </View>

            <View style={styles.inputBoxExpanded}>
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
              duration={600}
              delay={200 * i}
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

      {/* INFO */}
      {activeTab === "info" && (
        <View
          animation="fadeIn"
          duration={600}
          style={{ paddingHorizontal: moderateScale(22), marginTop: 20 }}
        >
          <TouchableOpacity
            onPress={() => setShowAbout(!showAbout)}
            style={styles.dropdownHeader}
          >
            <Text style={styles.dropdownTitle}>About This Track</Text>
            <Ionicons
              name={showAbout ? "chevron-up" : "chevron-down"}
              size={20}
              color="#A5A5A5"
            />
          </TouchableOpacity>

          {showAbout && (
            <Text animation="fadeIn" duration={500} style={styles.dropdownText}>
              {content.description ||
                "A deep dive into synth wave aesthetics, blending heavy basslines with ethereal melodies."}
            </Text>
          )}
        </View>
      )}

      {/* TRACKS */}
      {activeTab === "tracks" && (
        <View
          animation="fadeIn"
          duration={600}
          style={{ paddingHorizontal: moderateScale(22), marginTop: 20 }}
        >
          <Text
            style={{
              fontSize: moderateScale(16),
              fontWeight: "700",
              color: "#FD0202",
            }}
          >
            More from Crimson Echoes
          </Text>

          {upNextSongs.map((item, i) => (
            <TouchableOpacity
              key={item._id || i}
              onPress={() => navigation.push("MusicPreview", { content: item })}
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
                    {item.artistId
                      ? item.artistId.name || "Unknown"
                      : "Unknown"}
                  </Text>
                </View>
                <Text style={styles.upNextTime}>{item.duration || "0:00"}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={{ height: responsiveHeight(12) }} />
    </ScrollView>
  );
};

export default MusicPreviewScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    marginTop: 35,
    height: responsiveHeight(6),
    justifyContent: "center",
    alignItems: "center",
  },
  backBtn: {
    position: "absolute",
    left: 10,
    justifyContent: "center",
    height: "100%",
  },
  headerLogo: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    resizeMode: "contain",
  },

  carouselWrapper: {
    height: responsiveWidth(75),
    justifyContent: "center",
    alignItems: "center",
  },
  carouselItemWrapper: {
    width: responsiveWidth(55) + moderateScale(20),
    justifyContent: "center",
    alignItems: "center",
  },
  carouselCard: {
    width: responsiveWidth(55),
    height: responsiveWidth(60),
    borderRadius: 30,
    overflow: "hidden",
  },
  carouselImage: { width: "100%", height: "100%" },

  titleIconsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    paddingHorizontal: moderateScale(22),
  },

  songTitle: { fontSize: moderateScale(20), fontWeight: "600" },
  songArtist: { fontSize: moderateScale(13), color: "#ABABAB" },

  iconsRow: {
    flexDirection: "row",
    width: 120,
    justifyContent: "space-between",
  },

  progressContainer: {
    marginTop: moderateScale(25),
    paddingHorizontal: moderateScale(22),
  },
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
    borderRadius: 10,
    backgroundColor: "red",
    top: -4,
    marginLeft: -6,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  timeText: { fontSize: moderateScale(10), color: "#121212" },

  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: moderateScale(20),
    paddingHorizontal: moderateScale(22),
  },

  playButton: {
    width: responsiveWidth(20),
    height: responsiveWidth(20),
    borderRadius: 100,
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#FF0000",
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 20,
  },

  buyBtn: {
    borderWidth: 1,
    borderColor: "#563073",
    marginHorizontal: moderateScale(22),
    marginTop: moderateScale(10),
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
  },
  buyIcon: {
    width: 16,
    height: 16,
    marginRight: 8,
    resizeMode: "contain",
  },
  buyBtnText: { fontSize: moderateScale(14), fontWeight: "600" },

  upNextHeading: {
    marginTop: 28,
    fontSize: moderateScale(19),
    paddingHorizontal: moderateScale(22),
    fontFamily: "PlusJakartaSans-Bold",
  },
  upNextRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(18),
    paddingHorizontal: 18,
  },
  upNextRowBottom: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(18),
  },
  upNextImg: {
    width: responsiveWidth(14),
    height: responsiveWidth(14),
    borderRadius: 10,
    resizeMode: "contain",
  },
  upNextTitle: {
    fontSize: moderateScale(14),
    fontFamily: "PlusJakartaSans-Bold",
  },
  upNextArtist: {
    fontSize: moderateScale(11),
    color: "#A5A5A5",
    fontFamily: "PlusJakartaSans-SemiBold",
  },
  upNextTime: { fontSize: moderateScale(10), color: "#121212" },

  bottomTabs: {
    flexDirection: "row",
    marginTop: 24,
    paddingHorizontal: moderateScale(22),
    gap: 10,
  },
  redTab: {
    backgroundColor: "red",
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(18),
    borderRadius: 12,
  },
  whiteTab: {
    borderWidth: 1,
    borderColor: "red",
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(18),
    borderRadius: 12,
  },
  tabTextWhite: {
    color: "white",
    fontWeight: "600",
    fontSize: moderateScale(13),
  },
  tabTextRed: {
    color: "red",
    fontWeight: "600",
    fontSize: moderateScale(13),
  },

  commentsHeading: {
    marginTop: 26,
    paddingHorizontal: moderateScale(22),
    fontSize: moderateScale(16),
    fontFamily: "PlusJakartaSans-Bold",
  },

  commentInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: moderateScale(22),
    marginTop: 12,
    borderColor: "#848484",
    borderWidth: 1,
    paddingVertical: moderateScale(7),
    paddingHorizontal: moderateScale(10),
    borderRadius: moderateScale(14),
  },

  avatarCircle: {
    width: responsiveWidth(9),
    height: responsiveWidth(9),
    borderRadius: 50,
    backgroundColor: "#B85BFF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontWeight: "700",
    fontSize: moderateScale(12),
  },

  inputBoxExpanded: {
    flex: 1,
    marginLeft: 10,
    borderRadius: 12,
  },

  commentInput: { fontSize: 13 },

  commentRow: {
    flexDirection: "row",
    marginTop: 18,
    paddingHorizontal: moderateScale(22),
  },
  commentUserImg: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: 40,
    resizeMode: "contain",
  },
  commentUserName: {
    fontWeight: "700",
    fontSize: moderateScale(14),
    paddingRight: moderateScale(40),
  },
  commentTime: { fontSize: 11, color: "#121212" },

  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  dropdownTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#FD0202",
  },
  dropdownText: {
    fontSize: moderateScale(14),
    color: "#444",
    lineHeight: 20,
    marginTop: 10,
    fontFamily: "PlusJakartaSans-Regular",
  },
});
