import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation } from "@react-navigation/native";

import logoImage from "../../assets/third.png";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../../config/api";

const MPExploreScreen = () => {
  const navigation = useNavigation();
  const [explorePosts, setExplorePosts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Trending");
  const [activeType, setActiveType] = useState("Photos");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchExplore();
  }, [activeFilter, activeType]);

  const handleSearch = () => {
    fetchExplore(false, searchQuery);
  };

  const fetchExplore = async (isRefreshing = false, customQuery = "") => {
    if (isRefreshing) setRefreshing(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");

      let typeVal = "photo";
      if (activeType === "Videos") typeVal = "video";
      if (activeType === "Blog") typeVal = "blog";

      const url = customQuery.trim()
        ? `${BASE_URL}/marketplace/search?q=${encodeURIComponent(customQuery)}`
        : `${BASE_URL}/marketplace/explore?type=${typeVal}&filter=${activeFilter.toLowerCase()}`;

      const headers = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const response = await fetch(url, { headers });
      const data = await response.json();
      if (response.ok && data.data) {
        setExplorePosts(data.data);
      }
    } catch (error) {
      console.log("Fetch explore error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    fetchExplore(true);
  };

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
          <View style={styles.divider} />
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
              placeholder="Search by caption or tag..."
              placeholderTextColor="#777"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            <TouchableOpacity onPress={handleSearch}>
              <Ionicons name="search" size={20} color="#563073" />
            </TouchableOpacity>
          </View>
        </View>

        <View
          animation="fadeInLeft"
          delay={500}
          duration={800}
          style={styles.sectionRow}
        >
          <Text style={styles.sectionTitle}>Filters</Text>
          <View style={styles.line} />
        </View>

        {/* FILTER TABS */}
        <View
          animation="fadeIn"
          delay={400}
          duration={800}
          style={styles.tabsRow}
        >
          {["Trending", "Suggested", "Account"].map((filter) => (
            <TouchableOpacity
              key={filter}
              style={
                activeFilter === filter ? styles.activeTab : styles.inactiveTab
              }
              onPress={() => setActiveFilter(filter)}
            >
              <Text
                style={
                  activeFilter === filter
                    ? styles.activeTabText
                    : styles.inactiveTabText
                }
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View
          animation="fadeIn"
          delay={400}
          duration={800}
          style={styles.tabsRow}
        >
          {["Photos", "Videos", "Blog"].map((type) => (
            <TouchableOpacity
              key={type}
              style={
                activeType === type ? styles.activeTab : styles.inactiveTabArrow
              }
              onPress={() => setActiveType(type)}
            >
              <Text
                style={
                  activeType === type
                    ? styles.activeTabText
                    : styles.inactiveTabText
                }
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* IMAGE */}
        <View style={styles.imageGrid}>
          {explorePosts.length > 0 ? (
            explorePosts.map((item, index) => (
              <TouchableOpacity
                key={item._id || index}
                style={styles.gridImage}
                onPress={() => {
                  /* TODO navigate to single post view if available */
                }}
              >
                {item.mediaUrl ? (
                  <Image
                    source={{ uri: item.mediaUrl }}
                    style={{ width: "100%", height: "100%", borderRadius: 8 }}
                  />
                ) : (
                  <View
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: 8,
                      backgroundColor: "#f0f0f0",
                      padding: 8,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      numberOfLines={3}
                      style={{
                        fontSize: 12,
                        fontWeight: "bold",
                        textAlign: "center",
                        color: "#333",
                      }}
                    >
                      {item.title || "Blog Post"}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="search-outline"
                size={moderateScale(50)}
                color="#D9D9D9"
              />
              <Text style={styles.emptyText}>
                No posts found in Explore yet.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default MPExploreScreen;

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

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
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

  searchInput: { flex: 1, fontSize: 14, paddingLeft: 6 },

  tabsRow: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: responsiveWidth(4),
    marginTop: 10,
  },

  inactiveTab: {
    borderWidth: 1,
    borderColor: "#59307A",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },

  inactiveTabArrow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#59307A",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: "#301B69",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#301B69",
  },
  activeTabText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },

  inactiveTabText: {
    color: "#59307A",
    fontWeight: "600",
    fontSize: 12,
  },

  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(10),
  },

  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#59307A",
  },

  line: {
    height: 1.5,
    backgroundColor: "#59307A",
    flex: 1,
    marginLeft: 10,
    opacity: 0.5,
  },

  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: moderateScale(15),
  },

  gridImage: {
    width: responsiveWidth(33.33),
    height: responsiveHeight(30),
    resizeMode: "cover",
  },
  emptyContainer: {
    width: "100%",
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
