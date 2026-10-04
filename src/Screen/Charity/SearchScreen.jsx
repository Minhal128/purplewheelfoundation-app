import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation } from "@react-navigation/native";
import { BASE_URL } from "../../config/api";

const SearchScreen = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchQuery.length > 2) {
      handleSearch();
    } else if (searchQuery.length === 0) {
      setResults([]);
    }
  }, [searchQuery]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/charity/campaigns`); // In a real app, pass ?search=q
      const data = await response.json();
      if (response.ok && data.data) {
        // Filter locally for now
        const filtered = data.data.filter(
          (c) =>
            c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (c.purpose &&
              c.purpose.toLowerCase().includes(searchQuery.toLowerCase())),
        );
        setResults(filtered);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const [activeTab, setActiveTab] = useState("All");

  return (
    <View style={styles.container}>
      {/* TOP BAR */}
      <View animation="fadeInDown" duration={800} style={styles.topBar}>
        <Image
          source={require("../../assets/charitywelcome.png")}
          style={styles.topLogo}
        />
        <TouchableOpacity onPress={() => navigation.navigate("Admin")}>
          <Image
            source={require("../../assets/menu.png")}
            style={styles.iconSmall}
          />
        </TouchableOpacity>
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
            placeholder="Search campaigns..."
            placeholderTextColor="#777"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Ionicons name="search" size={20} color="#563073" />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          animation="fadeInLeft"
          delay={300}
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
          {["Active Camp.", "Recent Camp.", "Events"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.inactiveTab,
                activeTab === tab && styles.activeTabBg,
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.inactiveTabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* RESULTS SECTION */}
        <View style={styles.resultsContainer}>
          {loading ? (
            <ActivityIndicator
              size="large"
              color="#563073"
              style={{ marginTop: 40 }}
            />
          ) : results.length > 0 ? (
            results.map((campaign, index) => (
              <View
                key={campaign._id}
                animation="fadeInUp"
                delay={index * 100}
                style={styles.resultCard}
              >
                <Image
                  source={
                    campaign.thumbnailUrl
                      ? { uri: campaign.thumbnailUrl }
                      : require("../../assets/coverimg.png")
                  }
                  style={styles.resultImg}
                />
                <View style={styles.resultInfo}>
                  <Text style={styles.resultTitle}>{campaign.title}</Text>
                  <Text style={styles.resultPurpose}>
                    {campaign.purpose || "Campaign"}
                  </Text>
                  <TouchableOpacity
                    style={styles.viewBtn}
                    onPress={() =>
                      navigation.navigate("CampainDetails", {
                        campaignId: campaign._id,
                        campaign,
                      })
                    }
                  >
                    <Text style={styles.viewBtnText}>View</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : searchQuery.length > 2 ? (
            <Text style={styles.noResultsText}>
              No campaigns found for "{searchQuery}"
            </Text>
          ) : (
            <Text style={styles.noResultsText}>Start typing to search...</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default SearchScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(45),
  },
  topLogo: { width: 110, height: 35, resizeMode: "contain" },
  iconSmall: {
    width: moderateScale(20),
    height: moderateScale(20),
    resizeMode: "contain",
    marginTop: moderateScale(10),
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    paddingHorizontal: responsiveWidth(4),
    justifyContent: "space-between",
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
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#59307A",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  inactiveTabText: {
    color: "#59307A",
    fontWeight: "600",
    fontSize: 12,
  },
  activeTabBg: {
    backgroundColor: "#59307A",
  },
  activeTabText: {
    color: "#fff",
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
  resultsContainer: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(20),
    paddingBottom: moderateScale(50),
  },
  resultCard: {
    flexDirection: "row",
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    alignItems: "center",
  },
  resultImg: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: 8,
  },
  resultInfo: {
    flex: 1,
    marginLeft: 12,
  },
  resultTitle: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: "#121212",
    marginBottom: 4,
  },
  resultPurpose: {
    fontSize: moderateScale(12),
    color: "#666",
    marginBottom: 8,
  },
  viewBtn: {
    backgroundColor: "#563073",
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 15,
    alignSelf: "flex-start",
  },
  viewBtnText: {
    color: "#fff",
    fontSize: moderateScale(11),
    fontWeight: "600",
  },
  noResultsText: {
    textAlign: "center",
    color: "#999",
    marginTop: moderateScale(30),
    fontSize: moderateScale(14),
  },
});
