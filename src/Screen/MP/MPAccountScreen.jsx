import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Keyboard,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import * as Animatable from "react-native-animatable";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../../config/api";

import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";

const MPAccountScreen = () => {
  const navigation = useNavigation();
  const [user, setUser] = useState({});
  const [posts, setPosts] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState("");

  const [activeMainTab, setActiveMainTab] = useState("photos");
  const [postStatusTab, setPostStatusTab] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadInitialData();
    }, []),
  );

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const storedUser = await AsyncStorage.getItem("user");
      const token = await AsyncStorage.getItem("accessToken");
      console.log("[Account] Token exists:", !!token);
      console.log("[Account] User exists in storage:", !!storedUser);

      if (storedUser) {
        const userObj = JSON.parse(storedUser);
        console.log(
          "[Account] Full user object:",
          JSON.stringify(userObj, null, 2),
        );
        setUser(userObj);

        const userId = userObj._id || userObj.id;
        console.log("[Account] User ID:", userId);

        if (userId) {
          await fetchData(userId);
        } else {
          console.error(
            "[Account] ERROR: No user ID found in stored user object!",
          );
          // Fetch profile to get complete user data
          await fetchProfileOnly();
        }
      } else {
        console.error("[Account] ERROR: No user found in AsyncStorage");
      }
    } catch (e) {
      console.error("[Account] Error loading initial data:", e);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to load profile data",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchProfileOnly = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        console.error("[Account] No token available");
        return;
      }

      console.log("[Account] Fetching profile from backend...");
      const profileRes = await fetch(`${BASE_URL}/auth/get-profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        console.log(
          "[Account] Profile fetched successfully:",
          profileData.data,
        );
        const updatedUser = profileData.data;
        setUser(updatedUser);
        await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
      } else {
        console.error("[Account] Failed to fetch profile:", profileRes.status);
      }
    } catch (e) {
      console.error("[Account] Error fetching profile:", e);
    }
  };

  const fetchData = async (userId) => {
    try {
      let token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        console.error("[Account] No token for fetchData");
        return;
      }
      token = token.replace(/^["']+|["']+$/g, "");

      const headers = { Authorization: `Bearer ${token}` };
      console.log("[Account] Fetching data for userId:", userId);

      const [postsRes, draftsRes, schedRes, profileRes] = await Promise.all([
        fetch(`${BASE_URL}/marketplace/posts/user/${userId}`, { headers }),
        fetch(`${BASE_URL}/marketplace/drafts`, { headers }),
        fetch(`${BASE_URL}/marketplace/scheduled`, { headers }),
        fetch(`${BASE_URL}/auth/get-profile`, { headers }),
      ]);

      const [postsData, draftsData, schedData, profileData] = await Promise.all(
        [postsRes.json(), draftsRes.json(), schedRes.json(), profileRes.json()],
      );

      if (postsRes.ok) setPosts(postsData.data || []);
      if (draftsRes.ok) setDrafts(draftsData.data || []);
      if (schedRes.ok) setScheduled(schedData.data || []);
      if (profileRes.ok && profileData.data) {
        const updatedUser = profileData.data;
        console.log("[Account] Updated user from backend:", updatedUser);
        setUser(updatedUser);
        await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
      }
    } catch (e) {
      console.error("[Account] Error fetching account data:", e);
    }
  };

  const uploadMedia = async (uri) => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const storedUser = await AsyncStorage.getItem("user");

      if (!token) return null;

      // For OAuth users, return the local URI (can't upload to backend)
      const userObj = storedUser ? JSON.parse(storedUser) : {};
      if (
        userObj.authProvider === "google" ||
        userObj.authProvider === "facebook"
      ) {
        return uri; // Use local URI for OAuth users
      }

      const formData = new FormData();
      let filename = uri.split("/").pop() || "upload.jpg";
      let match = /\.(\w+)$/.exec(filename);
      let type = match ? `image/${match[1]}` : `image/jpeg`;
      if (!match) {
        filename += ".jpg";
      }

      const cleanUri =
        Platform.OS === "android" ? uri : uri.replace("file://", "");

      if (Platform.OS === "web") {
        const res = await fetch(uri);
        const blob = await res.blob();
        formData.append("image", blob, filename);
      } else {
        formData.append("image", { uri: cleanUri, name: filename, type });
      }

      const response = await fetch(`${BASE_URL}/upload/image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      return response.ok ? data.data.url : null;
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert(
        "Upload Error",
        `Network request failed. Please ensure the server is running at ${BASE_URL}`,
      );
      return null;
    }
  };

  const startEditing = (field, currentVal) => {
    setEditingField(field);
    setEditValue(currentVal || "");
  };

  const saveEdit = async () => {
    if (!editingField) return;
    Keyboard.dismiss();
    setLoading(true);
    const fieldName = editingField === "name" ? "fullName" : "bio";
    const success = await updateProfile(fieldName, editValue);
    if (success) {
      setEditingField(null);
    }
    setLoading(false);
  };

  const updateProfile = async (field, value) => {
    try {
      let token = await AsyncStorage.getItem("accessToken");

      if (!token) {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Please log in again",
        });
        return false;
      }

      token = token.replace(/^["']+|["']+$/g, "");

      const payload = { [field]: value };

      const response = await fetch(`${BASE_URL}/auth/update-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (response.ok) {
        const updatedUser = responseData?.data || { ...user, [field]: value };
        setUser(updatedUser);
        await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
        Toast.show({
          type: "success",
          text1: "Updated",
          text2: `${field} updated successfully`,
        });
        return true;
      } else {
        Toast.show({
          type: "error",
          text1: "Update Failed",
          text2: responseData.message || "Failed to update",
        });
        return false;
      }
    } catch (error) {
      console.error("[Account] Update profile error:", error);
      Toast.show({
        type: "error",
        text1: "Network Error",
        text2: "Could not connect to server",
      });
      return false;
    }
  };

  const handleEditImage = async (field) => {
    try {
      console.log(`[Account] Editing image for: ${field}`);
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "We need gallery access to update your profile photo.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      console.log(`[Account] Picker result:`, JSON.stringify(result));

      if (!result.canceled) {
        setLoading(true);
        const uri = result.assets[0].uri;
        console.log(`[Account] Selected URI: ${uri}`);

        Toast.show({
          type: "info",
          text1: "Uploading...",
          text2: "Please wait while we save your photo",
        });
        const url = await uploadMedia(uri);

        if (url) {
          console.log(`[Account] Upload success: ${url}`);
          await updateProfile(
            field === "avatar" ? "avatarUrl" : "coverUrl",
            url,
          );
          Toast.show({
            type: "success",
            text1: "Updated!",
            text2: "Your photo has been saved",
          });
        } else {
          console.error(`[Account] Upload failed for field: ${field}`);
          Toast.show({
            type: "error",
            text1: "Upload Failed",
            text2: "Could not save photo to server",
          });
        }
        setLoading(false);
      }
    } catch (err) {
      console.error(`[Account] Gallery/Upload error:`, err);
      Alert.alert("Error", `An unexpected error occurred: ${err.message}`);
      setLoading(false);
    }
  };

  const handleDraftPress = () => {
    setActiveMainTab(null);
    setPostStatusTab("draft");
  };

  const handleSchedulePress = () => {
    setActiveMainTab(null);
    setPostStatusTab("schedule");
  };

  const handleMainTabPress = (tab) => {
    setActiveMainTab(tab);
    setPostStatusTab(null);
  };

  const handlePublishDraft = async (postId) => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(`${BASE_URL}/marketplace/posts/${postId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isDraft: false }),
      });
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Draft published!",
        });
        loadInitialData();
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Could not publish draft",
        });
      }
    } catch (error) {
      console.error(error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Network error publishing draft",
      });
    }
  };

  const photosCount = posts.filter((p) => p.type === "photo").length;
  const videosCount = posts.filter((p) => p.type === "video").length;
  const blogsCount = posts.filter((p) => p.type === "blog").length;

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#9670FF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: responsiveHeight(3) }}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={moderateScale(20)} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoIcon}>
            <Ionicons name="notifications" size={moderateScale(20)} />
          </TouchableOpacity>
        </View>

        {/* COVER IMAGE */}
        <View>
          <Image
            source={
              user.coverUrl
                ? { uri: user.coverUrl }
                : require("../../assets/mpcover.png")
            }
            style={styles.coverImage}
          />
          <TouchableOpacity
            style={styles.coverEdit}
            onPress={() => handleEditImage("cover")}
          >
            <Ionicons name="pencil" size={moderateScale(10)} />
          </TouchableOpacity>
        </View>

        {/* PROFILE SECTION */}
        <View style={styles.profileWrapper}>
          <View style={styles.profileRow}>
            <View>
              <Image
                source={{
                  uri: user.avatarUrl || "https://via.placeholder.com/150",
                }}
                style={styles.profileImage}
              />
              <TouchableOpacity
                style={styles.profileEdit}
                onPress={() => handleEditImage("avatar")}
              >
                <Ionicons name="pencil" size={moderateScale(10)} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.profileRight}>
              <View style={styles.nameRow}>
                <View>
                  <View style={styles.nameWithEdit}>
                    {editingField === "name" ? (
                      <TextInput
                        style={styles.editInput}
                        value={editValue}
                        onChangeText={setEditValue}
                        onBlur={saveEdit}
                        autoFocus
                      />
                    ) : (
                      <>
                        <Text style={styles.userName}>
                          {user.fullName || "User Name"}
                        </Text>
                        <TouchableOpacity
                          style={styles.grayPencil}
                          onPress={() => startEditing("name", user.fullName)}
                        >
                          <Ionicons
                            name="pencil"
                            size={moderateScale(10)}
                            color="#fff"
                          />
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                  <Text style={styles.username}>
                    @{user.email ? user.email.split("@")[0] : "user"}
                  </Text>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity>
                    <Ionicons
                      name="logo-usd"
                      size={moderateScale(12)}
                      color="#35E200"
                    />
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

          {/* BIO */}
          <View style={styles.bioBox}>
            {editingField === "bio" ? (
              <View
                style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
              >
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={[styles.bio, { padding: 0 }]}
                    value={editValue}
                    onChangeText={setEditValue}
                    multiline
                    maxLength={150}
                    autoFocus
                  />
                  <Text style={styles.charCounter}>{editValue.length}/150</Text>
                </View>
                <TouchableOpacity onPress={saveEdit} style={{ marginLeft: 10 }}>
                  <Ionicons name="checkmark-circle" size={28} color="#FF6600" />
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text style={styles.bio}>
                  {user.bio || "Sharing moments and staying connected."}
                </Text>
                <TouchableOpacity
                  style={styles.grayPencilDec}
                  onPress={() => startEditing("bio", user.bio)}
                >
                  <Ionicons
                    name="pencil"
                    size={moderateScale(8)}
                    color="#fff"
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* QUICK LINKS */}
        <View style={styles.quickLinksContainer}>
          <TouchableOpacity
            style={styles.quickLinkBtn}
            onPress={() => navigation.navigate("EnterTainmentWelcome")}
          >
            <Ionicons
              name="musical-notes"
              size={moderateScale(16)}
              color="#fff"
            />
            <Text style={styles.quickLinkText}>Entertainment</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLinkBtnAlt}
            onPress={() => navigation.navigate("CharityWelcome")}
          >
            <Ionicons name="heart" size={moderateScale(16)} color="#fff" />
            <Text style={styles.quickLinkText}>Campaigns</Text>
          </TouchableOpacity>
        </View>

        {/* MAIN TABS */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeMainTab === "photos" && styles.activeTab]}
            onPress={() => handleMainTabPress("photos")}
          >
            <Text
              style={
                activeMainTab === "photos"
                  ? styles.activeTabText
                  : styles.tabText
              }
            >
              {photosCount < 10 ? `0${photosCount}` : photosCount} Photos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeMainTab === "videos" && styles.activeTab]}
            onPress={() => handleMainTabPress("videos")}
          >
            <Text
              style={
                activeMainTab === "videos"
                  ? styles.activeTabText
                  : styles.tabText
              }
            >
              {videosCount < 10 ? `0${videosCount}` : videosCount} Videos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeMainTab === "blogs" && styles.activeTab]}
            onPress={() => handleMainTabPress("blogs")}
          >
            <Text
              style={
                activeMainTab === "blogs"
                  ? styles.activeTabText
                  : styles.tabText
              }
            >
              {blogsCount < 10 ? `0${blogsCount}` : blogsCount} Blogs
            </Text>
          </TouchableOpacity>
        </View>

        {/* Buttons */}
        <View style={styles.subTabs}>
          <TouchableOpacity
            style={[
              styles.subTab,
              postStatusTab === "draft" && styles.subTabActive,
            ]}
            onPress={handleDraftPress}
          >
            <Text
              style={
                postStatusTab === "draft"
                  ? styles.subTabTextActive
                  : styles.subTabText
              }
            >
              Draft
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.subTab,
              postStatusTab === "schedule" && styles.subTabActive,
            ]}
            onPress={handleSchedulePress}
          >
            <Text
              style={
                postStatusTab === "schedule"
                  ? styles.subTabTextActive
                  : styles.subTabText
              }
            >
              Schedule
            </Text>
          </TouchableOpacity>
        </View>

        {postStatusTab === "draft" ? (
          drafts.length > 0 ? (
            <MPDraftCard
              posts={drafts}
              user={user}
              onPublishDraft={handlePublishDraft}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="document-text-outline"
                size={moderateScale(50)}
                color="#D9D9D9"
              />
              <Text style={styles.emptyText}>No drafts yet.</Text>
            </View>
          )
        ) : postStatusTab === "schedule" ? (
          scheduled.length > 0 ? (
            <MPScheduleCard posts={scheduled} user={user} />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="calendar-outline"
                size={moderateScale(50)}
                color="#D9D9D9"
              />
              <Text style={styles.emptyText}>No scheduled posts.</Text>
            </View>
          )
        ) : posts.filter((p) => p.type.startsWith(activeMainTab.slice(0, -1)))
            .length > 0 ? (
          <MPPostCard
            posts={posts.filter((p) =>
              p.type.startsWith(activeMainTab.slice(0, -1)),
            )}
            showActions={true}
            user={user}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="images-outline"
              size={moderateScale(50)}
              color="#D9D9D9"
            />
            <Text style={styles.emptyText}>No {activeMainTab} yet.</Text>
            <TouchableOpacity
              style={styles.createBtn}
              onPress={() => navigation.navigate("Create")}
            >
              <Text style={styles.createBtnText}>Create Post</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default MPAccountScreen;

const MPPostCard = ({ posts = [], showActions = true, user = {} }) => {
  const navigation = useNavigation();

  return (
    <>
      {posts.map((item, index) => (
        <Animatable.View
          key={item._id || index}
          animation="fadeInUp"
          duration={700}
          style={styles.card}
        >
          <View style={styles.userRow}>
            <View style={styles.userInfo}>
              <TouchableOpacity>
                <Image
                  source={{
                    uri: user.avatarUrl || "https://via.placeholder.com/150",
                  }}
                  style={styles.avatar}
                />
              </TouchableOpacity>
              <View>
                <Text style={styles.name}>{user.fullName}</Text>
                <Text style={styles.time}>
                  @{user.email ? user.email.split("@")[0] : "user"} ·{" "}
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString()
                    : "Just now"}
                </Text>
              </View>
            </View>
            <Ionicons name="ellipsis-horizontal" size={20} color="#D9D9D9" />
          </View>

          <Animatable.Image
            source={{ uri: item.mediaUrl }}
            style={styles.postImage}
          />

          {showActions && (
            <>
              <View style={styles.actionRow}>
                <View style={styles.actionItem}>
                  <Text style={styles.count}>{item.likesCount || 0}</Text>
                  <Ionicons name="heart" size={18} color="#59307A" />
                </View>
                <View style={styles.actionItem}>
                  <Text style={styles.count}>{item.commentsCount || 0}</Text>
                  <Ionicons
                    name="chatbubble-outline"
                    size={18}
                    color="#59307A"
                  />
                </View>
                <View style={styles.actionItem}>
                  <Text style={styles.count}>{item.sharesCount || 0}</Text>
                  <Ionicons
                    name="share-social-outline"
                    size={18}
                    color="#59307A"
                  />
                </View>
                <View style={styles.actionItem}>
                  <Text style={styles.count}>{item.viewsCount || 0}</Text>
                  <Ionicons name="stats-chart" size={18} color="#59307A" />
                </View>
              </View>

              {item.title ? (
                <Text
                  style={[
                    styles.desc,
                    { fontWeight: "bold", fontSize: 16, marginBottom: 4 },
                  ]}
                >
                  {item.title}
                </Text>
              ) : null}
              <Text style={styles.desc}>
                {item.caption || ""}
                {item.tags && item.tags.length > 0
                  ? item.tags.map((tag) => (
                      <Text key={tag} style={styles.tag}>
                        {" "}
                        #{tag}
                      </Text>
                    ))
                  : null}
              </Text>

              <View style={styles.commentContainer}>
                <TextInput
                  placeholder="Comment something nice..."
                  placeholderTextColor="#999"
                  style={styles.commentInput}
                />
                <TouchableOpacity style={styles.sendButton} onPress={() => {}}>
                  <Ionicons name="send" size={20} color="#ccc" />
                </TouchableOpacity>
              </View>
            </>
          )}
        </Animatable.View>
      ))}
      <View style={styles.bottomSpace} />
    </>
  );
};

const MPDraftCard = ({ posts = [], user = {}, onPublishDraft }) => {
  const navigation = useNavigation();

  return (
    <>
      {posts.map((item, index) => (
        <Animatable.View
          key={item._id || index}
          animation="fadeInUp"
          duration={700}
          style={styles.card}
        >
          <View style={styles.userRow}>
            <View style={styles.userInfo}>
              <TouchableOpacity>
                <Image
                  source={{
                    uri: user.avatarUrl || "https://via.placeholder.com/150",
                  }}
                  style={styles.avatar}
                />
              </TouchableOpacity>
              <View>
                <Text style={styles.name}>{user.fullName}</Text>
                <Text style={styles.time}>
                  @{user.email ? user.email.split("@")[0] : "user"} · Draft
                </Text>
              </View>
            </View>
            <Ionicons name="ellipsis-horizontal" size={20} color="#D9D9D9" />
          </View>
          <Animatable.Image
            source={{ uri: item.mediaUrl }}
            style={styles.postImage}
          />
          {item.title ? (
            <Text
              style={[
                styles.desc,
                { fontWeight: "bold", fontSize: 16, marginBottom: 4 },
              ]}
            >
              {item.title}
            </Text>
          ) : null}
          `r`n <Text style={styles.desc}>`r`n {item.caption}`r`n </Text>
          <View style={styles.draftButtonsContainer}>
            <TouchableOpacity
              style={[styles.draftButton, styles.publishButton]}
              onPress={() => onPublishDraft && onPublishDraft(item._id)}
            >
              <Text style={[styles.draftButtonText, styles.publishButtonText]}>
                Publish
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.draftButton}
              onPress={() =>
                navigation.navigate("EditDraftPost", { post: item })
              }
            >
              <Text style={styles.draftButtonText}>Edit Post</Text>
            </TouchableOpacity>
          </View>
        </Animatable.View>
      ))}
      <View style={styles.bottomSpace} />
    </>
  );
};

const MPScheduleCard = ({ posts = [], user = {} }) => {
  const navigation = useNavigation();

  return (
    <>
      {posts.map((item, index) => (
        <Animatable.View
          key={item._id || index}
          animation="fadeInUp"
          duration={700}
          style={styles.card}
        >
          <View style={styles.userRow}>
            <View style={styles.userInfo}>
              <TouchableOpacity>
                <Image
                  source={{
                    uri: user.avatarUrl || "https://via.placeholder.com/150",
                  }}
                  style={styles.avatar}
                />
              </TouchableOpacity>
              <View>
                <Text style={styles.name}>{user.fullName}</Text>
                <Text style={styles.time}>
                  @{user.email ? user.email.split("@")[0] : "user"} ·{" "}
                  {item.scheduledAt
                    ? new Date(item.scheduledAt).toLocaleString()
                    : "Scheduled"}
                </Text>
              </View>
            </View>
            <Ionicons name="ellipsis-horizontal" size={20} color="#D9D9D9" />
          </View>
          <Animatable.Image
            source={{ uri: item.mediaUrl }}
            style={styles.postImage}
          />
          {item.title ? (
            <Text
              style={[
                styles.desc,
                { fontWeight: "bold", fontSize: 16, marginBottom: 4 },
              ]}
            >
              {item.title}
            </Text>
          ) : null}
          `r`n <Text style={styles.desc}>`r`n {item.caption}`r`n </Text>
          <View style={styles.draftButtonsContainer}>
            <TouchableOpacity
              style={[styles.draftButton, styles.publishButton]}
            >
              <Text style={[styles.draftButtonText, styles.publishButtonText]}>
                Cancel Post
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.draftButton}
              onPress={() =>
                navigation.navigate("EditSchedulePost", { post: item })
              }
            >
              <Text style={styles.draftButtonText}>Edit Post</Text>
            </TouchableOpacity>
          </View>
        </Animatable.View>
      ))}
      <View style={styles.bottomSpace} />
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(7),
    marginTop: moderateScale(35),
    alignItems: "center",
  },

  backBtn: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#301B69",
    justifyContent: "center",
    alignItems: "center",
  },

  logoIcon: {
    width: moderateScale(36),
    height: moderateScale(36),
    justifyContent: "center",
    alignItems: "center",
  },

  coverImage: { width: "100%", height: responsiveHeight(20) },

  coverEdit: {
    position: "absolute",
    right: moderateScale(12),
    bottom: moderateScale(12),
    backgroundColor: "#fff",
    padding: moderateScale(4),
    borderRadius: 50,
  },

  profileWrapper: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: -responsiveHeight(4.5),
  },

  profileRow: { flexDirection: "row", alignItems: "center" },

  profileImage: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: 45,
    borderWidth: 2,
    borderColor: "#301B69",
    backgroundColor: "#eee",
  },

  profileEdit: {
    position: "absolute",
    left: -2,
    bottom: 2,
    backgroundColor: "#301B69",
    padding: moderateScale(6),
    borderRadius: 50,
  },

  profileRight: { flex: 1, marginLeft: responsiveWidth(1.5) },

  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    top: moderateScale(18),
  },

  nameWithEdit: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(6),
  },
  userName: { fontSize: moderateScale(14), fontWeight: "600" },
  username: { fontSize: moderateScale(10), color: "#93989D" },
  editInput: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#301B69",
    borderBottomWidth: 1,
    borderBottomColor: "#9670FF",
    minWidth: 100,
    padding: 0,
  },
  charCounter: {
    fontSize: moderateScale(9),
    color: "#8E8E8E",
    textAlign: "right",
    marginTop: 2,
  },

  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(5),
  },

  bioBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D9D9D9",
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
    marginTop: responsiveHeight(1.5),
  },

  bio: { flex: 1, fontSize: moderateScale(12), lineHeight: 16 },
  grayPencil: { backgroundColor: "#AFACAC", padding: 4, borderRadius: 50 },
  grayPencilDec: { backgroundColor: "#AFACAC", padding: 6, borderRadius: 50 },

  tabs: {
    flexDirection: "row",
    marginTop: responsiveHeight(3),
    marginHorizontal: 16,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: responsiveHeight(1.2),
    backgroundColor: "#EEE",
  },
  activeTab: { backgroundColor: "#9670FF" },
  tabText: { fontSize: 12 },
  activeTabText: { fontSize: 12, color: "#fff", fontWeight: "600" },

  subTabs: { flexDirection: "row", marginTop: 12, marginHorizontal: 16 },
  subTab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#9670FF",
  },
  subTabActive: { backgroundColor: "#9670FF" },
  subTabText: { color: "#9670FF" },
  subTabTextActive: { color: "#fff", fontWeight: "600" },

  card: { marginTop: 20, paddingHorizontal: responsiveWidth(5) },
  userRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  userInfo: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  name: { fontSize: 14, fontWeight: "700" },
  time: { fontSize: 11, color: "#888" },

  postImage: {
    width: "100%",
    height: responsiveHeight(35),
    borderRadius: 18,
    backgroundColor: "#eee",
  },
  actionRow: { flexDirection: "row", marginVertical: 10, gap: 10 },
  actionItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  count: { fontWeight: "600" },

  desc: { fontSize: 12, marginBottom: 10, marginTop: 10 },
  tag: { color: "#9670FF", fontWeight: "600" },

  commentContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    marginTop: 10,
  },
  commentInput: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 14,
    color: "#121212",
  },
  sendButton: {
    paddingRight: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  draftButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 10,
  },
  draftButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: moderateScale(8),
    borderWidth: 1,
    borderColor: "#301B69",
    borderRadius: 20,
  },
  publishButton: {
    backgroundColor: "#301B69",
  },
  draftButtonText: {
    color: "#301B69",
    fontWeight: "600",
    fontSize: moderateScale(13),
  },
  publishButtonText: {
    color: "#fff",
  },

  bottomSpace: { height: 120 },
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
  quickLinksContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(2),
    gap: 10,
  },
  quickLinkBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#301B69",
    paddingVertical: moderateScale(10),
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  quickLinkBtnAlt: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#9670FF",
    paddingVertical: moderateScale(10),
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  quickLinkText: {
    color: "#fff",
    fontSize: moderateScale(12),
    fontWeight: "600",
  },
});
