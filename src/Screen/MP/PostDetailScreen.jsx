import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation, useRoute } from "@react-navigation/native";
import { BASE_URL } from "../../config/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

const PostDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { post: initialPost, postId } = route.params || {};

  const [post, setPost] = useState(initialPost || null);
  const [loading, setLoading] = useState(!initialPost);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    if (postId || (initialPost && initialPost._id)) {
      fetchPostDetails(postId || initialPost._id);
    }
  }, [postId]);

  const fetchPostDetails = async (id) => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(`${BASE_URL}/marketplace/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setPost(data.data);
        setComments(data.data.comments || []);
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to load post",
        });
      }
    } catch (error) {
      console.log("Fetch post detail error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!post) return;
    const originalPost = { ...post };
    setPost({
      ...post,
      likesCount: post.hasLiked
        ? (post.likesCount || 1) - 1
        : (post.likesCount || 0) + 1,
      hasLiked: !post.hasLiked,
    });

    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        `${BASE_URL}/marketplace/posts/${post._id}/like`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) throw new Error();
    } catch (error) {
      setPost(originalPost);
    }
  };

  const handleSendComment = async () => {
    if (!commentText.trim() || !post) return;
    const text = commentText.trim();
    setCommentText("");

    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(
        `${BASE_URL}/marketplace/posts/${post._id}/comment`,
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
        fetchPostDetails(post._id); // Refresh to get new comment
        Toast.show({ type: "success", text1: "Commented" });
      }
    } catch (e) {}
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#59307A" />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.center}>
        <Text>Post not found</Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={{ color: "#fff" }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#59307A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* User Info */}
        <View style={styles.userRow}>
          <Image
            source={{
              uri: post.creator?.avatarUrl || "https://via.placeholder.com/150",
            }}
            style={styles.avatar}
          />
          <View>
            <Text style={styles.name}>{post.creator?.fullName || "User"}</Text>
            <Text style={styles.time}>
              {new Date(post.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>

        {/* Media */}
        {post.mediaUrl && (
          <Image source={{ uri: post.mediaUrl }} style={styles.postImage} />
        )}

        {/* Content */}
        <View style={styles.contentContainer}>
          {post.title && <Text style={styles.postTitle}>{post.title}</Text>}
          <Text style={styles.caption}>{post.caption}</Text>
          {post.tags && post.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {post.tags.map((tag) => (
                <Text key={tag} style={styles.tag}>
                  #{tag}{" "}
                </Text>
              ))}
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionItem} onPress={handleLike}>
            <Ionicons
              name={post.hasLiked ? "heart" : "heart-outline"}
              size={24}
              color={post.hasLiked ? "red" : "#59307A"}
            />
            <Text style={styles.actionText}>{post.likesCount || 0}</Text>
          </TouchableOpacity>
          <View style={styles.actionItem}>
            <Ionicons name="chatbubble-outline" size={22} color="#59307A" />
            <Text style={styles.actionText}>{post.commentsCount || 0}</Text>
          </View>
          <View style={styles.actionItem}>
            <Ionicons name="stats-chart-outline" size={22} color="#59307A" />
            <Text style={styles.actionText}>{post.viewsCount || 0}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <Text style={styles.sectionTitle}>Comments</Text>
          {comments.length > 0 ? (
            comments.map((c, i) => (
              <View key={c._id || i} style={styles.commentItem}>
                <Image
                  source={{
                    uri:
                      c.userId?.avatarUrl || "https://via.placeholder.com/150",
                  }}
                  style={styles.commentAvatar}
                />
                <View style={styles.commentContent}>
                  <Text style={styles.commentUser}>
                    {c.userId?.fullName || "User"}
                  </Text>
                  <Text style={styles.commentText}>{c.text}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noComments}>No comments yet.</Text>
          )}
        </View>
      </ScrollView>

      {/* Comment Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add a comment..."
          value={commentText}
          onChangeText={setCommentText}
          multiline
        />
        <TouchableOpacity
          onPress={handleSendComment}
          disabled={!commentText.trim()}
        >
          <Ionicons
            name="send"
            size={24}
            color={commentText.trim() ? "#59307A" : "#ccc"}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: moderateScale(50),
    paddingBottom: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#59307A" },
  userRow: { flexDirection: "row", alignItems: "center", padding: 15 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  name: { fontWeight: "bold", fontSize: 15 },
  time: { color: "#888", fontSize: 12 },
  postImage: {
    width: "100%",
    height: responsiveHeight(40),
    resizeMode: "cover",
  },
  contentContainer: { padding: 15 },
  postTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  caption: { fontSize: 14, lineHeight: 20, color: "#333" },
  tagsContainer: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  tag: { color: "#59307A", fontWeight: "600" },
  actionRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 20,
  },
  actionItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  actionText: { fontWeight: "600", color: "#333" },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 10 },
  commentsSection: { padding: 15, paddingBottom: 100 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 15 },
  commentItem: { flexDirection: "row", marginBottom: 15 },
  commentAvatar: { width: 32, height: 32, borderRadius: 16, marginRight: 10 },
  commentContent: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 10,
    borderRadius: 12,
  },
  commentUser: { fontWeight: "bold", fontSize: 13, marginBottom: 2 },
  commentText: { fontSize: 13, color: "#444" },
  noComments: { textAlign: "center", color: "#888", marginTop: 10 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    paddingBottom: Platform.OS === "ios" ? 30 : 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    maxHeight: 100,
  },
  backBtn: {
    marginTop: 20,
    backgroundColor: "#59307A",
    padding: 10,
    borderRadius: 10,
  },
});

export default PostDetailScreen;
