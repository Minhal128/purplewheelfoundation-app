import React, { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Keyboard,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../../config/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import Toast from "react-native-toast-message";

import logoImage from "../../assets/third.png";
import uploadImage from "../../assets/uplaod.png";

const MPPostScreen = () => {
  const navigation = useNavigation();
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSponsored, setIsSponsored] = useState(false);
  const [caption, setCaption] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [scheduledDate, setScheduledDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [isScheduled, setIsScheduled] = useState(false);
  const [postType, setPostType] = useState("photo"); // New state for post filter

  useEffect(() => {
    console.log("SELECTED IMAGE UPDATED:", selectedImage);
  }, [selectedImage]);

  const openGallery = async () => {
    try {
      console.log("Attempting to open gallery...");
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "We need permission to access your gallery to upload images.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        allowsEditing: true,
        quality: 0.8,
      });

      console.log("Picker result:", JSON.stringify(result));

      if (!result.canceled) {
        const asset = result.assets[0];
        const uri = asset.uri;

        if (asset.type === "video") {
          const extension = uri.split(".").pop().toLowerCase();
          if (extension !== "mp4" && extension !== "mov") {
            Toast.show({
              type: "error",
              text1: "Invalid Video",
              text2: "Please select an MP4 suitable video.",
            });
            return;
          }
          setPostType("video");
        } else {
          if (postType === "video") setPostType("photo");
        }

        console.log("Setting selected image:", uri);
        setSelectedImage(uri);
        Toast.show({
          type: "success",
          text1: "Media Selected",
          text2: "Now you can write a caption and post!",
        });
      } else {
        console.log("Picker canceled");
      }
    } catch (err) {
      console.error("Gallery Error:", err);
      Alert.alert("Gallery Error", `Failed to open gallery: ${err.message}`);
    }
  };

  const uploadMedia = async (uri) => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return null;

      const formData = new FormData();
      let filename = uri.split("/").pop() || "upload.jpg";
      let match = /\.(\w+)$/.exec(filename);
      let ext = match ? match[1].toLowerCase() : "jpg";
      let type = "image/jpeg";

      const isVideo = ["mp4", "mov", "avi"].includes(ext);

      if (isVideo) {
        type = `video/${ext === "mov" ? "quicktime" : ext}`;
      } else if (match) {
        type = `image/${ext}`;
      }

      if (!match) {
        filename += ".jpg";
      }

      const cleanUri =
        Platform.OS === "android" ? uri : uri.replace("file://", "");

      const fieldName = isVideo ? "media" : "image";
      const endpoint = isVideo
        ? `${BASE_URL}/upload/media`
        : `${BASE_URL}/upload/image`;

      if (Platform.OS === "web") {
        const response = await fetch(uri);
        const blob = await response.blob();
        formData.append(fieldName, blob, filename);
      } else {
        formData.append(fieldName, {
          uri: cleanUri,
          name: filename,
          type: type,
        });
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        return data.data.url;
      } else {
        console.error("Upload error details:", data);
        return null;
      }
    } catch (error) {
      console.error("Upload function error:", error);
      Alert.alert(
        "Upload Error",
        `Network request failed. Please check if the server is running at ${BASE_URL}`,
      );
      return null;
    }
  };

  const clearForm = () => {
    setCaption("");
    setTitle("");
    setSelectedImage(null);
    setIsSponsored(false);
    setIsScheduled(false);
    setScheduledDate(new Date());
    setPostType("photo");
  };

  const handlePost = async () => {
    if (!caption.trim()) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please write a caption",
      });
      return;
    }
    if (
      postType === "video" &&
      (!selectedImage ||
        (!selectedImage.toLowerCase().endsWith(".mp4") &&
          !selectedImage.toLowerCase().endsWith(".mov")))
    ) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please upload a valid MP4/MOV video file",
      });
      return;
    }

    const token = await AsyncStorage.getItem("accessToken");
    if (!token) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please login first",
      });
      return;
    }

    Keyboard && Keyboard.dismiss && Keyboard.dismiss();
    setLoading(true);

    try {
      let uploadedUrl = selectedImage;
      if (selectedImage && !selectedImage.startsWith("http")) {
        const url = await uploadMedia(selectedImage);
        if (!url) {
          setLoading(false);
          return;
        }
        uploadedUrl = url;
      }

      const payload = {
        caption,
        title,
        mediaUrl: uploadedUrl || "",
        isSponsored,
        type: postType,
        ...(isScheduled && { scheduledAt: scheduledDate.toISOString() }),
      };

      const endpoint = isScheduled
        ? `${BASE_URL}/marketplace/schedule`
        : `${BASE_URL}/marketplace/create`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Posted!",
          text2: "Your post is now live",
        });
        clearForm();
        navigation.goBack();
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Failed to post",
        });
      }
    } catch (error) {
      Toast.show({ type: "error", text1: "Error", text2: "Network error" });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    const token = await AsyncStorage.getItem("accessToken");
    if (!token) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please login first",
      });
      return;
    }

    try {
      let uploadedUrl = selectedImage;
      if (selectedImage && !selectedImage.startsWith("http")) {
        const url = await uploadMedia(selectedImage);
        uploadedUrl = url || selectedImage;
      }

      await fetch(`${BASE_URL}/marketplace/drafts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          caption,
          title,
          mediaUrl: uploadedUrl || "",
          isSponsored,
          type: postType,
        }),
      });

      Toast.show({ type: "success", text1: "Saved", text2: "Draft saved!" });
      clearForm();
      navigation.goBack();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to save draft",
      });
    }
  };

  const [dateMode, setDateMode] = useState("date");

  const onDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || scheduledDate;

    if (Platform.OS === "android") {
      setShowPicker(false);
      if (event.type === "set") {
        setScheduledDate(currentDate);
        if (dateMode === "date") {
          setDateMode("time");
          setShowPicker(true);
        } else {
          setIsScheduled(true);
          Toast.show({
            type: "success",
            text1: "Scheduled",
            text2: `Set for ${currentDate.toLocaleString()}`,
          });
        }
      } else {
        setIsScheduled(false);
      }
    } else {
      setShowPicker(Platform.OS === "ios");
      setScheduledDate(currentDate);
      if (event.type === "set") {
        setIsScheduled(true);
        Toast.show({
          type: "success",
          text1: "Scheduled",
          text2: `Set for ${currentDate.toLocaleString()}`,
        });
      } else {
        setIsScheduled(false);
      }
    }
  };

  const handleSchedule = () => {
    setDateMode("date");
    setShowPicker(true);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: responsiveHeight(15) }}
      >
        <View animation="fadeInDown" duration={600}>
          <View style={styles.topBar}>
            <Image source={logoImage} style={styles.logoImage} />
            <TouchableOpacity
              onPress={() => navigation.navigate("Notification")}
            >
              <Ionicons name="notifications" size={24} color="#59307A" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.backRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={18} color="#59307A" />
          </TouchableOpacity>
          <Text style={styles.backText}>Post Something</Text>
        </View>

        {/* POST TYPE SELECTOR */}
        <View animation="fadeIn" duration={400} style={styles.typeSelectorRow}>
          {["photo", "video", "blog"].map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typePill,
                postType === type && styles.activeTypePill,
              ]}
              onPress={() => {
                setPostType(type);
                if (type === "blog") {
                  // Blog can have optional photo or just text
                }
              }}
            >
              <Text
                style={[
                  styles.typePillText,
                  postType === type && styles.activeTypePillText,
                ]}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* POST CARD */}
        <View animation="fadeInUp" duration={600}>
          <TouchableOpacity style={styles.uploadCard} onPress={openGallery}>
            {selectedImage ? (
              <Image
                source={{ uri: selectedImage }}
                style={styles.previewImage}
              />
            ) : (
              <Image source={uploadImage} style={styles.uploadIcon} />
            )}
          </TouchableOpacity>
        </View>

        <View animation="fadeIn" delay={200}>
          {postType === "blog" && (
            <View style={[styles.captionBox, { marginBottom: 15 }]}>
              <TextInput
                placeholder="Blog Title (Heading)"
                placeholderTextColor="#8E8E8E"
                value={title}
                onChangeText={setTitle}
                style={[
                  styles.captionInput,
                  { fontWeight: "bold", fontSize: 16 },
                ]}
              />
            </View>
          )}
          <View style={styles.captionBox}>
            <TextInput
              placeholder={
                postType === "blog"
                  ? "Write your blog content"
                  : "Write a Caption"
              }
              placeholderTextColor="#8E8E8E"
              multiline
              maxLength={2000}
              value={caption}
              onChangeText={setCaption}
              style={styles.captionInput}
            />
            <Text style={styles.counter}>{caption.length}/2000</Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setIsSponsored(!isSponsored)}
          style={styles.sponsoredRow}
        >
          <View style={styles.checkbox}>
            {isSponsored && (
              <View animation="bounceIn" duration={400}>
                <Ionicons name="checkmark" size={14} color="#59307A" />
              </View>
            )}
          </View>
          <Text style={styles.sponsoredText}>Mark as Sponsored Post</Text>
        </TouchableOpacity>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={handleSaveDraft}
          >
            <Text style={styles.secondaryText}>Save As Draft</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryBtn, isScheduled && styles.activeBtn]}
            onPress={handleSchedule}
          >
            <Text
              style={[styles.secondaryText, isScheduled && styles.activeText]}
            >
              {isScheduled
                ? `Scheduled: ${scheduledDate.toLocaleDateString()}`
                : "Schedule Post"}
            </Text>
          </TouchableOpacity>
        </View>

        {showPicker && (
          <DateTimePicker
            value={scheduledDate}
            mode={Platform.OS === "ios" ? "datetime" : dateMode}
            display="default"
            onChange={onDateChange}
            minimumDate={new Date()}
          />
        )}

        <TouchableOpacity
          style={[styles.postBtn, loading && { opacity: 0.7 }]}
          onPress={handlePost}
          disabled={loading}
        >
          <Text style={styles.postText}>{loading ? "Posting..." : "Post"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default MPPostScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(45),
  },

  logoImage: {
    width: moderateScale(80),
    height: moderateScale(30),
    resizeMode: "contain",
  },

  backRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5),
  },

  backBtn: {
    width: moderateScale(34),
    height: moderateScale(34),
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#59307A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: moderateScale(10),
  },

  backText: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "#59307A",
  },
  typeSelectorRow: {
    flexDirection: "row",
    marginHorizontal: responsiveWidth(5),
    marginVertical: responsiveHeight(1.5),
    justifyContent: "space-between",
  },
  typePill: {
    flex: 1,
    marginHorizontal: moderateScale(4),
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(25),
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  activeTypePill: {
    backgroundColor: "#59307A",
  },
  typePillText: {
    color: "#8E8E8E",
    fontSize: moderateScale(13),
    fontWeight: "600",
  },
  activeTypePillText: {
    color: "#FFF",
  },
  uploadCard: {
    height: responsiveHeight(30),
    backgroundColor: "#F8F8F8",
    borderRadius: moderateScale(15),
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(3),
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderStyle: "dashed",
  },
  uploadIcon: {
    width: moderateScale(50),
    height: moderateScale(50),
    resizeMode: "contain",
    opacity: 0.8,
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  activeBtn: {
    backgroundColor: "#59307A",
  },
  activeText: {
    color: "#fff",
  },

  captionBox: {
    backgroundColor: "#EEEEEE",
    borderRadius: moderateScale(12),
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(2),
    paddingHorizontal: moderateScale(10),
    height: responsiveHeight(14),
    paddingBottom: moderateScale(8),
  },

  captionInput: {
    flex: 1,
    textAlignVertical: "top",
    fontSize: moderateScale(10),
    color: "#121212",
  },

  counter: {
    alignSelf: "flex-end",
    fontSize: moderateScale(10),
    color: "#888",
  },

  sponsoredRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5),
  },

  checkbox: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderWidth: 1,
    borderColor: "#59307A",
    marginRight: moderateScale(8),
    justifyContent: "center",
    alignItems: "center",
  },

  sponsoredText: {
    fontSize: moderateScale(12),
    color: "#59307A",
  },

  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(2),
  },

  secondaryBtn: {
    width: "48%",
    paddingVertical: responsiveHeight(1),
    borderRadius: moderateScale(10),
    backgroundColor: "#EEEEEE",
    alignItems: "center",
  },

  secondaryText: {
    fontSize: moderateScale(12),
    color: "#59307A",
    fontWeight: "500",
  },

  postBtn: {
    backgroundColor: "#301B69",
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(3),
    borderRadius: moderateScale(25),
    paddingVertical: responsiveHeight(1.4),
    alignItems: "center",
    marginBottom: responsiveHeight(4),
  },

  postText: {
    color: "#fff",
    fontSize: moderateScale(14),
    fontWeight: "600",
  },
});
