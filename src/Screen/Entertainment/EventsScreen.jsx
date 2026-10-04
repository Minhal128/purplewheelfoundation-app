import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  FlatList,
} from "react-native";

import { moderateScale } from "react-native-size-matters";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { useNavigation } from "@react-navigation/native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import MusicPlayButton from "../../Components/Entertainment/MusicPlayButton";
import { BASE_URL } from "../../config/api";

const EventsScreen = () => {
  const navigation = useNavigation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/entertainment/events`);
      const data = await resp.json();
      if (resp.ok && data.data) {
        setEvents(data.data);
      }
    } catch (e) {
      console.error("Error fetching events:", e);
    } finally {
      setLoading(false);
    }
  };

  const renderEventCard = ({ item }) => (
    <View animation="fadeInUp" duration={900}>
      <ImageBackground
        source={
          item.imageUrl
            ? { uri: item.imageUrl }
            : require("../../assets/splashthird.png")
        }
        style={styles.cardBg}
        imageStyle={{ borderRadius: moderateScale(12) }}
      >
        {/* Gradient Overlay */}
        <LinearGradient
          colors={["#ff000077", "#000000"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.gradientOverlay}
        />

        {/* Card Content */}
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardDate}>
            {new Date(item.date).toLocaleDateString()}
          </Text>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.detailsBtn}
              onPress={() =>
                navigation.navigate("EventDetail", { event: item })
              }
            >
              <Text style={styles.detailsText}>Details</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.remindBtn}>
              <Text style={styles.remindText}>Remind me</Text>
              <Ionicons
                name="notifications-outline"
                size={moderateScale(14)}
                color="#fff"
                style={{ marginLeft: 4 }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled>
        {/* TOP BAR */}
        <View animation="fadeInDown" duration={800} style={styles.topBar}>
          <Image
            source={require("../../assets/first.png")}
            style={styles.logo}
          />
          <View style={styles.rightIcons}>
            <Image
              source={require("../../assets/not.png")}
              style={styles.notificationImage}
            />
            <TouchableOpacity
              onPress={() => navigation.navigate("AccountSettings")}
            >
              <Image
                source={require("../../assets/profileicon.png")}
                style={styles.profileImage}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* SEARCH BAR */}
        <View
          animation="fadeInUp"
          duration={800}
          delay={100}
          style={styles.searchBox}
        >
          <Ionicons
            name="search"
            size={20}
            color="gray"
            style={{ marginRight: 8 }}
          />
          <TextInput
            placeholder="Search In Library"
            placeholderTextColor="black"
            style={styles.searchInput}
          />
        </View>

        {/* HEADING */}
        <View
          animation="fadeInUp"
          duration={800}
          delay={300}
          style={styles.headingRow}
        >
          <Text style={styles.heading}>Events and Fresh Uploads</Text>
        </View>

        {/* EVENT CARDS */}
        <View style={styles.cardContainer}>
          {events.map((item, index) => (
            <React.Fragment key={item._id || index}>
              {renderEventCard({ item })}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>

      {/* FIXED PLAYER */}
      <View style={styles.fixedPlayer}>
        <MusicPlayButton />
      </View>
    </View>
  );
};

export default EventsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: moderateScale(10),
    marginTop: moderateScale(35),
    paddingHorizontal: responsiveWidth(5),
  },

  logo: {
    width: responsiveWidth(29),
    height: responsiveHeight(6),
    resizeMode: "contain",
  },

  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(14),
  },

  notificationImage: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    resizeMode: "contain",
  },

  profileImage: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: moderateScale(50),
    resizeMode: "contain",
  },

  searchBox: {
    marginTop: moderateScale(20),
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(10),
    height: responsiveHeight(5.5),
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#563073",
    borderWidth: 1,
    marginHorizontal: responsiveWidth(5),
  },

  searchInput: { fontSize: moderateScale(14), flex: 1 },

  headingRow: {
    paddingHorizontal: responsiveWidth(5),
    marginTop: moderateScale(15),
  },

  heading: {
    fontSize: moderateScale(18),
    fontFamily: "PlusJakartaSans-Bold",
  },

  cardContainer: {
    marginTop: moderateScale(15),
    paddingHorizontal: responsiveWidth(5),
    marginBottom: responsiveHeight(10),
  },

  cardBg: {
    width: "100%",
    height: responsiveHeight(20),
    borderRadius: moderateScale(12),
    marginBottom: moderateScale(15),
    justifyContent: "flex-end",
  },

  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: moderateScale(12),
  },

  cardContent: {
    padding: moderateScale(12),
  },

  cardTitle: {
    color: "#fff",
    fontSize: moderateScale(22),
    fontFamily: "PlusJakartaSans-SemiBold",
  },

  cardDate: {
    color: "#fff",
    marginTop: moderateScale(2),
    fontSize: moderateScale(15),
  },

  btnRow: {
    flexDirection: "row",
    marginTop: moderateScale(8),
    alignItems: "center",
  },

  detailsBtn: {
    borderColor: "#fff",
    borderWidth: 1,
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(10),
    marginRight: moderateScale(10),
  },

  detailsText: { color: "#fff", fontSize: moderateScale(12) },

  remindBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#fff",
    borderWidth: 1,
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(10),
  },

  remindText: { color: "#fff", fontSize: moderateScale(12) },

  fixedPlayer: {
    position: "absolute",
    bottom: responsiveHeight(1.5),
    alignSelf: "center",
    zIndex: 999,
  },
});
