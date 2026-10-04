import React, { useState, useEffect } from "react";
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
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../../config/api";

import logoImage from "../../assets/third.png";

const SavedPostScreen = () => {
  const navigation = useNavigation();
  const [savedPosts, setSavedPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  const fetchSavedPosts = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(`${BASE_URL}/marketplace/saved`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setSavedPosts(data.data || []);
        setFilteredPosts(data.data || []);
      }
    } catch (e) {
      console.log("Error fetching saved posts:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (!text) {
      setFilteredPosts(savedPosts);
      return;
    }
    const filtered = savedPosts.filter(
      (post) =>
        post.caption?.toLowerCase().includes(text.toLowerCase()) ||
        post.tags?.some((tag) =>
          tag.toLowerCase().includes(text.toLowerCase()),
        ),
    );
    setFilteredPosts(filtered);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TOPBAR */}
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

        {/* SEARCH BAR */}
        <View
          animation="fadeIn"
          delay={200}
          duration={800}
          style={styles.searchRow}
        >
          <TouchableOpacity
            style={styles.optionIconBox}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={20} color="#563073" />
          </TouchableOpacity>

          <View style={styles.searchBox}>
            <TextInput
              placeholder="Search saved posts..."
              placeholderTextColor="#777"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={handleSearch}
            />
            <Ionicons name="search" size={20} color="#563073" />
          </View>
        </View>

        <View
          animation="fadeInLeft"
          delay={500}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Saved Posts</Text>
        </View>

        {/* IMAGES */}
        <View style={styles.imageGrid}>
          {filteredPosts.length > 0 ? (
            filteredPosts.map((item, index) => (
              <TouchableOpacity
                key={item._id || index}
                style={styles.gridImageContainer}
                onPress={() =>
                  navigation.navigate("PostDetail", { post: item })
                }
              >
                <Image
                  source={{
                    uri: item.mediaUrl || "https://via.placeholder.com/300",
                  }}
                  style={styles.gridImage}
                />
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="bookmark-outline"
                size={moderateScale(50)}
                color="#D9D9D9"
              />
              <Text style={styles.emptyText}>
                {loading ? "Loading..." : "No saved posts found"}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default SavedPostScreen;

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

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(18),
    paddingHorizontal: responsiveWidth(4),
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#563073",
    borderRadius: 20,
    height: moderateScale(40),
    flex: 1,
    paddingHorizontal: 12,
  },

  optionIconBox: {
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderColor: "#563073",
    borderWidth: 1,
    padding: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: moderateScale(14),
    paddingLeft: 6,
  },

  sectionRow: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(12),
  },

  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#59307A",
  },

  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: moderateScale(16),
    paddingHorizontal: responsiveWidth(4),
  },

  gridImageContainer: {
    width: "48%",
    marginBottom: moderateScale(12),
  },
  gridImage: {
    width: "100%",
    height: responsiveHeight(15),
    borderRadius: moderateScale(10),
    resizeMode: "cover",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    marginTop: 50,
  },
  emptyText: {
    color: "#888",
    fontSize: 16,
  },
});
