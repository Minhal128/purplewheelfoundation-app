import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { BASE_URL } from "../../config/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

import logoImage from "../../assets/third.png";

const MPHomeScreen = () => {
  const navigation = useNavigation();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [commentTexts, setCommentTexts] = useState({});
  const [currentUser, setCurrentUser] = useState(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [commentsModalVisible, setCommentsModalVisible] = useState(false);
  const [currentComments, setCurrentComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [modalCommentText, setModalCommentText] = useState("");
  const [activeTab, setActiveTab] = useState("Recents");

  useEffect(() => {
    loadUser();
  }, []);

  const getSortedPosts = () => {
    switch (activeTab) {
      case "Trending":
        return [...posts].sort(
          (a, b) =>
            (b.likesCount || 0) +
            (b.viewsCount || 0) -
            ((a.likesCount || 0) + (a.viewsCount || 0)),
        );
      case "Suggested":
        return [...posts].sort(() => Math.random() - 0.5);
      case "Recents":
      default:
        return [...posts].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );
    }
  };

  const loadUser = async () => {
    const usr = await AsyncStorage.getItem("user");
    if (usr) setCurrentUser(JSON.parse(usr));
  };

  const handleLike = async (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((p) =>
        p._id === postId
          ? {
              ...p,
              likesCount: p.hasLiked
                ? (p.likesCount || 1) - 1
                : (p.likesCount || 0) + 1,
              hasLiked: !p.hasLiked,
            }
          : p,
      ),
    );

    try {
      const token = await AsyncStorage.getItem("accessToken");
      await fetch(`${BASE_URL}/marketplace/posts/${postId}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      console.log("Like error", error);
    }
  };

  const handleSendComment = async (postId) => {
    const text = commentTexts[postId]?.trim();
    if (!text) return;

    setPosts((prevPosts) =>
      prevPosts.map((p) =>
        p._id === postId
          ? { ...p, commentsCount: (p.commentsCount || 0) + 1 }
          : p,
      ),
    );
    setCommentTexts((prev) => ({ ...prev, [postId]: "" }));

    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(
        `${BASE_URL}/marketplace/posts/${postId}/comment`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text }),
        },
      );
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Comment posted!",
        });
      } else {
        throw new Error("Failed");
      }
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to post comment",
      });
    }
  };

  const handleShare = () => {
    Toast.show({
      type: "info",
      text1: "Share",
      text2: "Sharing is coming soon!",
    });
  };

  const showOptions = (post) => {
    setSelectedPost(post);
    setOptionsModalVisible(true);
  };

  const handleSavePost = async () => {
    if (!selectedPost) return;
    setOptionsModalVisible(false);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        `${BASE_URL}/marketplace/posts/${selectedPost._id}/save`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (res.ok) {
        Toast.show({
          type: "success",
          text1: "Saved",
          text2: "Post added to bookmarks!",
        });
      }
    } catch (e) {}
  };

  const handleDeletePost = async () => {
    if (!selectedPost) return;
    setOptionsModalVisible(false);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        `${BASE_URL}/marketplace/posts/${selectedPost._id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p._id !== selectedPost._id));
        Toast.show({
          type: "success",
          text1: "Deleted",
          text2: "Post removed successfully!",
        });
      }
    } catch (e) {}
  };

  const openComments = async (postId) => {
    setCommentsModalVisible(true);
    setLoadingComments(true);
    setSelectedPost(posts.find((p) => p._id === postId));
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(`${BASE_URL}/marketplace/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentComments(data.data.comments || []);
      }
    } catch (e) {
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSendModalComment = async () => {
    const text = modalCommentText.trim();
    if (!text || !selectedPost) return;
    setModalCommentText("");
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        `${BASE_URL}/marketplace/posts/${selectedPost._id}/comment`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text }),
        },
      );
      if (res.ok) {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === selectedPost._id
              ? { ...p, commentsCount: (p.commentsCount || 0) + 1 }
              : p,
          ),
        );
        openComments(selectedPost._id);
      }
    } catch (e) {}
  };

  const fetchFeed = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    else setLoading(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");

      const headers = {
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(
        `${BASE_URL}/marketplace/feed?ts=${Date.now()}`,
        {
          headers,
        },
      );

      if (response.status === 304) {
        return;
      }

      const raw = await response.text();
      let result = {};
      if (raw) {
        try {
          result = JSON.parse(raw);
        } catch (parseError) {
          console.error("Feed parse error:", parseError);
          console.error("Feed raw response:", raw);
          throw new Error("Invalid feed response format");
        }
      }

      if (response.ok) {
        // The feed API returns a paginated object { posts, total, page, pages }
        const incomingPosts = result?.data?.posts || result?.data || [];
        setPosts(Array.isArray(incomingPosts) ? incomingPosts : []);
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: result?.message || `Failed to fetch feed (${response.status})`,
        });
      }
    } catch (error) {
      console.error("Fetch feed error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Network error. Please try again.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    fetchFeed(true);
  };

  useFocusEffect(
    useCallback(() => {
      fetchFeed();
      loadUser();
    }, []),
  );

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#59307A"]}
          />
        }
      >
        {/* TOP BAR */}
        <View animation="fadeInDown" duration={600}>
          <View style={styles.topBar}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: moderateScale(10) }}>
                <Ionicons name="arrow-back" size={24} color="#59307A" />
              </TouchableOpacity>
              <Image source={logoImage} style={styles.logoImage} />
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate("Notification")}
            >
              <Ionicons name="notifications" size={24} color="#59307A" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />
        </View>

        {/* TABS */}
        <View style={styles.tabsRow}>
          {["Trending", "Recents", "Suggested"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabButton,
                activeTab === tab && { backgroundColor: "#301B69" },
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[styles.tabText, activeTab === tab && { color: "#FFF" }]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* POSTS */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#59307A"
            style={{ marginTop: 50 }}
          />
        ) : posts.length > 0 ? (
          getSortedPosts().map((item, index) => (
            <View
              key={item._id}
              animation="fadeInUp"
              duration={700}
              delay={index * 150}
              style={styles.card}
            >
              {/* USER ROW */}
              <View style={styles.userRow}>
                <View style={styles.userInfo}>
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate("MPCreatorProfile", {
                        creator: item.creator,
                      })
                    }
                  >
                    <Image
                      source={{
                        uri:
                          item.creator && item.creator.avatarUrl
                            ? item.creator.avatarUrl
                            : "https://via.placeholder.com/150",
                      }}
                      style={styles.avatar}
                    />
                  </TouchableOpacity>
                  <View>
                    <Text style={styles.name}>
                      {item.creator && item.creator.fullName
                        ? item.creator.fullName
                        : "Unknown User"}
                    </Text>
                    <Text style={styles.time}>
                      @
                      {item.creator && item.creator.email
                        ? item.creator.email.split("@")[0]
                        : "user"}{" "}
                      ·{" "}
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : "Just now"}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={{ padding: 10 }}
                  onPress={() => showOptions(item)}
                >
                  <Ionicons
                    name="ellipsis-horizontal"
                    size={20}
                    color="#D9D9D9"
                  />
                </TouchableOpacity>
              </View>

              {/* POST IMAGE */}
              {item.mediaUrl ? (
                <Image
                  animation="zoomIn"
                  duration={600}
                  source={{ uri: item.mediaUrl }}
                  style={styles.postImage}
                />
              ) : null}

              {/* ACTION ROW */}
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => handleLike(item._id)}
                >
                  <Text style={styles.count}>{item.likesCount || 0}</Text>
                  <Ionicons
                    name={item.hasLiked ? "heart" : "heart-outline"}
                    size={22}
                    color={item.hasLiked ? "red" : "#59307A"}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => openComments(item._id)}
                >
                  <Text style={styles.count}>{item.commentsCount || 0}</Text>
                  <Ionicons
                    name="chatbubble-outline"
                    size={20}
                    color="#59307A"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => handleShare(item._id)}
                >
                  <Text style={styles.count}>{item.sharesCount || 0}</Text>
                  <Ionicons
                    name="share-social-outline"
                    size={20}
                    color="#59307A"
                  />
                </TouchableOpacity>

                <View style={styles.actionItem}>
                  <Text style={styles.count}>{item.viewsCount}</Text>
                  <Ionicons name="stats-chart" size={18} color="#59307A" />
                </View>
              </View>

              {/* DESCRIPTION */}
              {item.title ? (
                <Text
                  style={[
                    styles.desc,
                    {
                      fontWeight: "bold",
                      fontSize: 16,
                      marginBottom: 4,
                      marginTop: 4,
                    },
                  ]}
                >
                  {item.title}
                </Text>
              ) : null}
              <Text style={styles.desc}>
                {item.caption}{" "}
                {item.tags && item.tags.length > 0
                  ? item.tags.map((tag) => (
                      <Text key={tag} style={styles.tag}>
                        #{tag}{" "}
                      </Text>
                    ))
                  : null}
              </Text>

              {/* COMMENT */}
              <View
                animation="fadeInUp"
                delay={300}
                style={styles.commentContainer}
              >
                <TextInput
                  placeholder="Comment something nice..."
                  placeholderTextColor="#999"
                  style={styles.commentInput}
                  value={commentTexts[item._id] || ""}
                  onChangeText={(text) =>
                    setCommentTexts((prev) => ({ ...prev, [item._id]: text }))
                  }
                />
                <TouchableOpacity
                  style={styles.sendButton}
                  onPress={() => handleSendComment(item._id)}
                  disabled={!commentTexts[item._id]?.trim()}
                >
                  <Ionicons
                    name="send"
                    size={20}
                    color={commentTexts[item._id]?.trim() ? "#59307A" : "#ccc"}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="images-outline"
              size={moderateScale(50)}
              color="#D9D9D9"
            />
            <Text style={styles.emptyText}>
              No posts yet. Be the first to post!
            </Text>
            <TouchableOpacity
              style={styles.createBtn}
              onPress={() => navigation.navigate("Create")}
            >
              <Text style={styles.createBtnText}>Create Post</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.bottomSpace} />
      </ScrollView>

      <Modal
        visible={optionsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOptionsModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setOptionsModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.bottomSheet}>
              <View style={styles.sheetHandle} />
              <TouchableOpacity
                style={styles.sheetOption}
                onPress={handleSavePost}
              >
                <Ionicons name="bookmark-outline" size={24} color="#121212" />
                <Text style={styles.sheetOptionText}>Save to Bookmarks</Text>
              </TouchableOpacity>
              {selectedPost &&
                currentUser &&
                selectedPost.creator._id === currentUser._id && (
                  <TouchableOpacity
                    style={[
                      styles.sheetOption,
                      { borderTopWidth: 1, borderColor: "#eee" },
                    ]}
                    onPress={handleDeletePost}
                  >
                    <Ionicons name="trash-outline" size={24} color="red" />
                    <Text style={[styles.sheetOptionText, { color: "red" }]}>
                      Delete Post
                    </Text>
                  </TouchableOpacity>
                )}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <Modal
        visible={commentsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCommentsModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={[styles.bottomSheet, { height: "80%" }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.commentsHeader}>
              <Text style={styles.commentsTitle}>Comments</Text>
              <TouchableOpacity onPress={() => setCommentsModalVisible(false)}>
                <Ionicons name="close" size={24} color="#121212" />
              </TouchableOpacity>
            </View>
            {loadingComments ? (
              <ActivityIndicator
                size="large"
                color="#59307A"
                style={{ marginTop: 20 }}
              />
            ) : (
              <FlatList
                data={currentComments}
                keyExtractor={(c) => c._id}
                contentContainerStyle={{ paddingBottom: 20 }}
                renderItem={({ item }) => (
                  <View style={styles.commentItem}>
                    <Image
                      source={{
                        uri:
                          item.userId?.avatarUrl ||
                          "https://via.placeholder.com/150",
                      }}
                      style={styles.commentAvatar}
                    />
                    <View style={styles.commentBody}>
                      <Text style={styles.commentAuthor}>
                        {item.userId?.fullName || "User"}{" "}
                        <Text style={styles.commentTime}>
                          {new Date(item.createdAt).toLocaleDateString()}
                        </Text>
                      </Text>
                      <Text style={styles.commentText}>{item.text}</Text>
                    </View>
                  </View>
                )}
                ListEmptyComponent={
                  <Text
                    style={{
                      textAlign: "center",
                      marginTop: 20,
                      color: "#8e8e8e",
                    }}
                  >
                    No comments yet.
                  </Text>
                }
              />
            )}
            <View style={[styles.commentContainer, { marginBottom: 20 }]}>
              <TextInput
                placeholder="Add a comment..."
                placeholderTextColor="#999"
                style={styles.commentInput}
                value={modalCommentText}
                onChangeText={setModalCommentText}
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleSendModalComment}
                disabled={!modalCommentText.trim()}
              >
                <Ionicons
                  name="send"
                  size={20}
                  color={modalCommentText.trim() ? "#59307A" : "#ccc"}
                />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default MPHomeScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* TOP BAR */
  topBar: {
    marginTop: moderateScale(50),
    paddingHorizontal: responsiveWidth(5),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logoImage: {
    width: moderateScale(80),
    height: moderateScale(30),
    resizeMode: "contain",
  },

  divider: {
    height: 1,
    backgroundColor: "#D9D9D9",
    marginTop: moderateScale(10),
    marginHorizontal: moderateScale(20),
  },

  /* TABS */
  tabsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: responsiveWidth(5),
    marginTop: moderateScale(20),
  },

  tabButton: {
    borderWidth: 1,
    borderColor: "#301B69",
    borderRadius: 20,
    paddingVertical: moderateScale(5),
    paddingHorizontal: moderateScale(18),
  },

  tabText: {
    fontSize: moderateScale(12),
    color: "#301B69",
    fontWeight: "600",
  },

  /* CARD */
  card: {
    marginTop: moderateScale(20),
    paddingHorizontal: responsiveWidth(5),
  },

  userRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: moderateScale(12),
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: 22,
    marginRight: 10,
    borderColor: "#301B69",
    borderWidth: 1,
  },

  name: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: "#121212",
  },

  time: {
    fontSize: moderateScale(11),
    color: "#888",
  },

  postImage: {
    width: "100%",
    height: responsiveHeight(35),
    borderRadius: 18,
    marginBottom: moderateScale(14),
  },

  actionRow: {
    flexDirection: "row",
    marginBottom: moderateScale(10),
    gap: moderateScale(10),
  },

  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  count: {
    fontSize: moderateScale(14),
    color: "#121212",
    fontWeight: "600",
  },

  desc: {
    fontSize: moderateScale(12),
    color: "#333",
    marginBottom: moderateScale(10),
    lineHeight: 18,
  },

  tag: {
    color: "#9670FF",
    fontWeight: "600",
  },

  commentContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    marginTop: moderateScale(10),
  },
  commentInput: {
    flex: 1,
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(14),
    fontSize: moderateScale(12),
    color: "#121212",
  },
  sendButton: {
    paddingRight: moderateScale(14),
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  bottomSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
  },
  sheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: "#ddd",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 15,
  },
  sheetOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },
  sheetOptionText: { fontSize: 16, marginLeft: 15, color: "#121212" },
  commentsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  commentsTitle: { fontSize: 18, fontWeight: "bold" },
  commentItem: { flexDirection: "row", marginBottom: 15 },
  commentAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 10 },
  commentBody: { flex: 1 },
  commentAuthor: { fontWeight: "bold", fontSize: 14, marginBottom: 2 },
  commentTime: { fontWeight: "normal", color: "#8e8e8e", fontSize: 12 },
  commentText: { fontSize: 14, color: "#333" },

  bottomSpace: {
    height: moderateScale(120),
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
  createBtn: {
    marginTop: moderateScale(20),
    backgroundColor: "#59307A",
    paddingHorizontal: moderateScale(30),
    paddingVertical: moderateScale(10),
    borderRadius: 25,
  },
  createBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: moderateScale(13),
  },
});
