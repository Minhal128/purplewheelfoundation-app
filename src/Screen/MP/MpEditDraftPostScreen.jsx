import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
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

import logoImage from "../../assets/third.png";

const MPEditDraftPostScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { post } = route.params || {};

  const [caption, setCaption] = useState(post?.caption || "");
  const [selectedImage, setSelectedImage] = useState(post?.mediaUrl || null);
  const [loading, setLoading] = useState(false);

  const handleSaveEdits = async () => {
    if (!caption.trim()) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Caption cannot be empty",
      });
      return;
    }

    setLoading(true);
    try {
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
            isDraft: true, // Keep it as draft
          }),
        },
      );

      const data = await response.json();
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Draft updated",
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

  const handlePublish = async () => {
    if (!caption.trim()) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Caption cannot be empty",
      });
      return;
    }

    setLoading(true);
    try {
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
            isDraft: false, // Publish the draft
          }),
        },
      );

      const data = await response.json();
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Post published!",
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data.message || "Publish failed",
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
          <Text style={styles.backText}>Edit Post</Text>
        </View>

        <View animation="fadeInUp" duration={600}>
          <View style={styles.uploadCard}>
            <Image
              source={
                selectedImage
                  ? { uri: selectedImage }
                  : {
                      uri: "https://via.placeholder.com/300",
                    }
              }
              style={{
                width: "100%",
                height: "100%",
                borderRadius: moderateScale(12),
              }}
            />
          </View>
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
          style={[
            styles.postBtn,
            { backgroundColor: "#FF6600", marginTop: 10 },
          ]}
          onPress={handlePublish}
          disabled={loading}
        >
          <Text style={[styles.postText, { color: "#fff" }]}>
            {loading ? "Publishing..." : "Publish Draft"}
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

export default MPEditDraftPostScreen;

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

  uploadCard: {
    height: responsiveHeight(24),
    backgroundColor: "#EEEEEE",
    borderRadius: moderateScale(12),
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(3),
    overflow: "hidden",
  },

  uploadImage: {
    width: moderateScale(60),
    height: moderateScale(60),
    tintColor: "#6E6E6E",
    resizeMode: "contain",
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
    borderRadius: moderateScale(10),
    paddingVertical: responsiveHeight(1.4),
    alignItems: "center",
    marginBottom: responsiveHeight(1.6),
  },

  postBtnBottom: {
    backgroundColor: "#FF3C3C",
    marginHorizontal: responsiveWidth(5),
    borderRadius: moderateScale(10),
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
