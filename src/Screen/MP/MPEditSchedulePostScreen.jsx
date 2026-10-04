import React, { useState, useRef } from "react";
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
import * as Animatable from "react-native-animatable";
import { useNavigation, useRoute } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import { BASE_URL } from "../../config/api";
import * as ImagePicker from "expo-image-picker";

import logoImage from "../../assets/third.png";

const MPEditSchedulePostScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { post } = route.params || {};

  const [caption, setCaption] = useState(post?.caption || "");
  const [selectedImage, setSelectedImage] = useState(post?.mediaUrl || null);
  const [loading, setLoading] = useState(false);

  // Parse Date
  const dateObj = post?.scheduledAt ? new Date(post.scheduledAt) : new Date();
  const [dd, setDd] = useState(String(dateObj.getDate()).padStart(2, "0"));
  const [mm, setMm] = useState(String(dateObj.getMonth() + 1).padStart(2, "0"));
  const [yy, setYy] = useState(String(dateObj.getFullYear()).slice(-2));

  let hours = dateObj.getHours();
  const ampmVal = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'

  const [hour, setHour] = useState(String(hours));
  const [min, setMin] = useState(String(dateObj.getMinutes()).padStart(2, "0"));
  const [ampm, setAmpm] = useState(ampmVal);

  const mmRef = useRef();
  const yyRef = useRef();
  const hourRef = useRef();
  const minRef = useRef();
  const ampmRef = useRef();

  const openGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const uploadMedia = async (uri) => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return null;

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

      console.log("--- EDIT SCHEDULE UPLOAD DEBUG START ---");
      const response = await fetch(`${BASE_URL}/upload/image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      console.log("Response Status:", response.status);
      const data = await response.json();
      console.log("Response Data:", data);
      console.log("--- EDIT SCHEDULE UPLOAD DEBUG END ---");

      return response.ok ? data.data.url : null;
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert(
        "Upload Error",
        `Network request failed. Please check server at ${BASE_URL}`,
      );
      return null;
    }
  };

  const handleSaveEdits = async () => {
    if (!caption.trim()) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Caption cannot be empty",
      });
      return;
    }

    // Reconstruction of date string
    const fullYear = 2000 + parseInt(yy);
    const dateStr = `${fullYear}-${mm}-${dd}T${ampm === "PM" && hour !== "12" ? parseInt(hour) + 12 : ampm === "AM" && hour === "12" ? "00" : hour.padStart(2, "0")}:${min}:00`;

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

      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(
        `${BASE_URL}/marketplace/posts/${post._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            caption,
            mediaUrl: uploadedUrl,
            scheduledAt: dateStr,
          }),
        },
      );

      const data = await response.json();
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Schedule updated",
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Update failed",
        });
      }
    } catch (error) {
      Toast.show({ type: "error", text1: "Error", text2: "Network error" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(
        `${BASE_URL}/marketplace/posts/${post._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Post deleted",
        });
        navigation.goBack();
      } else {
        const data = await response.json();
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Delete failed",
        });
      }
    } catch (error) {
      Toast.show({ type: "error", text1: "Error", text2: "Network error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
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
          <Text style={styles.backText}>Edit Scheduled Post</Text>
        </View>

        <View animation="fadeInUp" duration={600}>
          <TouchableOpacity style={styles.uploadCard} onPress={openGallery}>
            <Image
              source={
                selectedImage
                  ? { uri: selectedImage }
                  : {
                      uri: "https://via.placeholder.com/300",
                    }
              }
              style={styles.uploadImageFull}
            />
            <View style={styles.editOverlay}>
              <Ionicons name="camera" size={24} color="#fff" />
              <Text style={styles.editText}>Change Image</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View animation="fadeIn" delay={200}>
          <View style={styles.captionBox}>
            <TextInput
              placeholder="Write your caption..."
              placeholderTextColor="#8E8E8E"
              multiline
              maxLength={500}
              style={styles.captionInput}
              value={caption}
              onChangeText={setCaption}
            />
            <Text style={styles.counter}>{caption.length}/500</Text>
          </View>
        </View>

        {/* DATE & TIME */}
        <View style={styles.scheduleRow}>
          {/* DATE */}
          <View style={styles.inputGroupLeft}>
            <TextInput
              placeholder="DD"
              style={styles.smallInput}
              keyboardType="numeric"
              maxLength={2}
              value={dd}
              onChangeText={(t) => {
                setDd(t);
                if (t.length === 2) mmRef.current.focus();
              }}
            />
            <TextInput
              ref={mmRef}
              placeholder="MM"
              style={styles.smallInput}
              keyboardType="numeric"
              maxLength={2}
              value={mm}
              onChangeText={(t) => {
                setMm(t);
                if (t.length === 2) yyRef.current.focus();
              }}
            />
            <TextInput
              ref={yyRef}
              placeholder="YY"
              style={styles.smallInput}
              keyboardType="numeric"
              maxLength={2}
              value={yy}
              onChangeText={(t) => {
                setYy(t);
                if (t.length === 2) hourRef.current.focus();
              }}
            />
          </View>

          {/* TIME */}
          <View style={styles.inputGroup}>
            <TextInput
              ref={hourRef}
              placeholder="0"
              style={styles.timeInput}
              keyboardType="numeric"
              maxLength={2}
              value={hour}
              onChangeText={(t) => {
                setHour(t);
                if (t.length === 2) minRef.current.focus();
              }}
            />
            <TextInput
              ref={minRef}
              placeholder="00"
              style={styles.timeInput}
              keyboardType="numeric"
              maxLength={2}
              value={min}
              onChangeText={(t) => {
                setMin(t);
                if (t.length === 2) ampmRef.current.focus();
              }}
            />
            <TextInput
              ref={ampmRef}
              placeholder="AM"
              style={styles.amPmInput}
              maxLength={2}
              value={ampm}
              onChangeText={setAmpm}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.postBtn}
          onPress={handleSaveEdits}
          disabled={loading}
        >
          <Text style={styles.postText}>
            {loading ? "Saving..." : "Save Edits"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.postBtnBottom}
          onPress={handleDelete}
          disabled={loading}
        >
          <Text style={styles.postText}>
            {loading ? "Deleting..." : "Delete Post"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default MPEditSchedulePostScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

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

  uploadCard: {
    height: responsiveHeight(24),
    backgroundColor: "#EEEEEE",
    borderRadius: moderateScale(12),
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(3),
    overflow: "hidden",
  },

  uploadImageFull: {
    width: "100%",
    height: "100%",
    borderRadius: moderateScale(12),
  },
  editOverlay: {
    position: "absolute",
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: moderateScale(8),
    gap: moderateScale(8),
  },
  editText: {
    color: "#fff",
    fontSize: moderateScale(12),
    fontWeight: "600",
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

  captionInput: { flex: 1, textAlignVertical: "top", fontSize: 10 },
  counter: { alignSelf: "flex-end", fontSize: 10, color: "#888" },

  scheduleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(2),
  },

  inputGroup: {
    flexDirection: "row",
    gap: moderateScale(6),
    marginRight: moderateScale(15),
    marginTop: moderateScale(10),
  },
  inputGroupLeft: {
    flexDirection: "row",
    gap: moderateScale(6),
    marginLeft: moderateScale(15),
    marginTop: moderateScale(10),
  },

  smallInput: {
    width: moderateScale(42),
    height: moderateScale(36),
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#301B69",
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    paddingVertical: 0,
  },

  timeInput: {
    width: moderateScale(42),
    height: moderateScale(36),
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#301B69",
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    paddingVertical: 0,
  },

  amPmInput: {
    width: moderateScale(46),
    height: moderateScale(36),
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#301B69",
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    paddingVertical: 0,
    textTransform: "uppercase",
  },

  postBtn: {
    backgroundColor: "#301B69",
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(3),
    borderRadius: 10,
    paddingVertical: responsiveHeight(1.4),
    alignItems: "center",
    marginBottom: moderateScale(12),
  },

  postBtnBottom: {
    backgroundColor: "#FF3C3C",
    marginHorizontal: responsiveWidth(5),
    borderRadius: 10,
    paddingVertical: responsiveHeight(1.4),
    alignItems: "center",
    marginBottom: responsiveHeight(4),
  },

  postText: { color: "#fff", fontSize: 14, fontWeight: "600" },
});
