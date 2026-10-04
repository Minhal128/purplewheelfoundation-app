import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";

import MPPostCard from "../../Components/MP/MPPostCard";
import { useRoute, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../../config/api";

const MPCreatorProfileScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const creator = route.params?.creator || {};

  const [activeTab, setActiveTab] = useState("photos");
  const [posts, setPosts] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (creator._id) {
      fetchUserPosts();
      fetchUserProfile();
    } else {
      setLoading(false);
    }
  }, [creator._id]);

  const fetchUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(`${BASE_URL}/auth/user/${creator._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setUserProfile(data.data);
        const myUserString = await AsyncStorage.getItem("user");
        if (myUserString) {
          const myUser = JSON.parse(myUserString);
          setIsFollowing(
            data.data.followers?.some(
              (f) => f._id === myUser._id || f === myUser._id,
            ),
          );
        }
      }
    } catch (e) {
      console.log(e);
    }
  };

  const handleFollowToggle = async () => {
    setIsFollowing(!isFollowing);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      await fetch(`${BASE_URL}/auth/follow/${creator._id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (e) {
      console.log(e);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return;

      const response = await fetch(
        `${BASE_URL}/marketplace/posts/user/${creator._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = await response.json();
      if (response.ok && data.data) {
        setPosts(data.data);
      }
    } catch (e) {
      console.log("Error fetching user posts:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: responsiveHeight(3) }}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.leftHeader}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="chevron-back" size={moderateScale(20)} />
            </TouchableOpacity>

            <Image
              source={require("../../assets/third.png")}
              style={styles.headerLogo}
            />
          </View>

          <TouchableOpacity style={styles.logoIcon}>
            <Ionicons name="notifications" size={moderateScale(20)} />
          </TouchableOpacity>
        </View>

        {/* Cover Image */}
        <Image
          source={require("../../assets/mpcover.png")}
          style={styles.coverImage}
        />

        {/* Profile Section */}
        <View style={styles.profileWrapper}>
          <View style={styles.profileRow}>
            <Image
              source={{
                uri: creator.avatarUrl || "https://via.placeholder.com/150",
              }}
              style={styles.profileImage}
            />

            <View style={styles.profileRight}>
              <View style={styles.nameRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {creator.fullName || "Unknown User"}
                  </Text>
                  <Text style={styles.username}>
                    @{creator.email ? creator.email.split("@")[0] : "user"}
                  </Text>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[
                      styles.followBtn,
                      isFollowing && { backgroundColor: "#ccc" },
                    ]}
                    onPress={handleFollowToggle}
                  >
                    <Text
                      style={[
                        styles.followText,
                        isFollowing && { color: "#333" },
                      ]}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity>
                    <Ionicons
                      name="ellipsis-horizontal"
                      size={moderateScale(18)}
                      color="#D9D9D9"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          <Text style={styles.bio}>
            {userProfile?.bio || creator.bio || "No bio provided."}
          </Text>

          <TouchableOpacity style={styles.tipBtn}>
            <Text style={styles.tipText}>Tip</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "photos" && styles.activeTab]}
            onPress={() => setActiveTab("photos")}
          >
            <Text
              style={
                activeTab === "photos" ? styles.activeTabText : styles.tabText
              }
            >
              {`${posts.filter((p) => p.type === "photo").length < 10 ? "0" : ""}${posts.filter((p) => p.type === "photo").length} Photos`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "videos" && styles.activeTab]}
            onPress={() => setActiveTab("videos")}
          >
            <Text
              style={
                activeTab === "videos" ? styles.activeTabText : styles.tabText
              }
            >
              {`${posts.filter((p) => p.type === "video").length < 10 ? "0" : ""}${posts.filter((p) => p.type === "video").length} Videos`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "blogs" && styles.activeTab]}
            onPress={() => setActiveTab("blogs")}
          >
            <Text
              style={
                activeTab === "blogs" ? styles.activeTabText : styles.tabText
              }
            >
              {`${posts.filter((p) => p.type === "blog").length < 10 ? "0" : ""}${posts.filter((p) => p.type === "blog").length} Blogs`}
            </Text>
          </TouchableOpacity>
        </View>

        {/* TAB CONTENT */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#59307A"
            style={{ marginTop: 20 }}
          />
        ) : posts.filter((p) => p.type.startsWith(activeTab.slice(0, -1)))
            .length > 0 ? (
          <MPPostCard
            data={posts.filter((p) =>
              p.type.startsWith(activeTab.slice(0, -1)),
            )}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="images-outline"
              size={moderateScale(50)}
              color="#D9D9D9"
            />
            <Text style={styles.emptyText}>
              No {activeTab} yet from this creator.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default MPCreatorProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(7),
    marginTop: moderateScale(35),
  },

  leftHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(10),
  },

  backBtn: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
  },

  headerLogo: {
    width: moderateScale(80),
    height: moderateScale(30),
    resizeMode: "contain",
    marginTop: moderateScale(10),
  },

  logoIcon: {
    width: moderateScale(36),
    height: moderateScale(36),
    justifyContent: "center",
    alignItems: "center",
    marginTop: moderateScale(10),
  },

  coverImage: {
    width: "100%",
    height: responsiveHeight(20),
  },

  profileWrapper: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: -responsiveHeight(4.5),
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  profileImage: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(45),
    borderWidth: 2,
    borderColor: "#301B69",
  },

  profileRight: {
    flex: 1,
    marginLeft: responsiveWidth(1.5),
  },

  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    top: moderateScale(18),
  },

  userName: {
    fontSize: moderateScale(14),
    fontWeight: "600",
  },

  username: {
    fontSize: moderateScale(10),
    color: "#93989D",
  },

  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(8),
  },

  followBtn: {
    backgroundColor: "#301B69",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(0.3),
    borderRadius: moderateScale(20),
  },

  followText: {
    color: "#fff",
    fontSize: moderateScale(12),
  },

  bio: {
    fontSize: moderateScale(12),
    color: "#121212",
    marginTop: responsiveHeight(1.5),
    lineHeight: moderateScale(16),
  },

  tipBtn: {
    marginTop: responsiveHeight(1.5),
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "#301B69",
    paddingHorizontal: responsiveWidth(8),
    paddingVertical: responsiveHeight(0.6),
    borderRadius: moderateScale(20),
  },

  tipText: {
    color: "#2E145C",
    fontSize: moderateScale(12),
  },

  tabs: {
    flexDirection: "row",
    marginTop: responsiveHeight(3),
    marginHorizontal: moderateScale(16),
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: responsiveHeight(1.2),
    backgroundColor: "#EEEEEE",
  },
  activeTab: {
    backgroundColor: "#9670FF",
  },
  tabText: {
    fontSize: moderateScale(12),
    color: "#121212",
  },
  activeTabText: {
    fontSize: moderateScale(12),
    color: "#fff",
    fontWeight: "600",
  },
  emptyContainer: {
    marginTop: moderateScale(60),
    alignItems: "center",
    paddingHorizontal: responsiveWidth(10),
  },
  emptyText: {
    fontSize: moderateScale(14),
    color: "#8E8E8E",
    marginTop: moderateScale(10),
    textAlign: "center",
    fontWeight: "500",
  },
});
