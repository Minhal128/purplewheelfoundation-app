import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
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
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import { BASE_URL } from "../../config/api";

const AddNewCampainScreen = () => {
  const navigation = useNavigation();

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [purpose, setPurpose] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLaunchCampaign = async () => {
    if (!title || !purpose || !goalAmount) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please fill out all required fields",
      });
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(`${BASE_URL}/charity/campaigns`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          location,
          purpose,
          goalAmount: parseFloat(goalAmount),
          description,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Campaign launched successfully!",
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: "error",
          text1: "Launch Failed",
          text2: data.message || "Something went wrong",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Network error. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TOP BAR */}
        <View animation="fadeInDown" duration={800} style={styles.topBar}>
          <Image
            source={require("../../assets/charitywelcome.png")}
            style={styles.topLogo}
          />
          <TouchableOpacity>
            <Image
              source={require("../../assets/menu.png")}
              style={styles.iconSmall}
            />
          </TouchableOpacity>
        </View>

        {/* BACK + TEXT ROW */}
        <View
          animation="fadeIn"
          delay={200}
          duration={800}
          style={styles.textRow}
        >
          <View style={styles.backWithText}>
            <TouchableOpacity
              style={styles.optionIconBox}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="chevron-back" size={18} color="#563073" />
            </TouchableOpacity>
            <View>
              <Text style={styles.screenTitle}>New Campaign</Text>
            </View>
          </View>
        </View>

        {/* FORM SECTION */}
        <View style={styles.formContainer}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Campaign Title"
          />

          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="City, Country"
          />

          <Text style={styles.label}>Purpose *</Text>
          <TextInput
            style={styles.input}
            value={purpose}
            onChangeText={setPurpose}
            placeholder="e.g. Food Crisis"
          />

          <Text style={styles.label}>Donation Goals *</Text>
          <TextInput
            style={styles.input}
            value={goalAmount}
            onChangeText={setGoalAmount}
            keyboardType="numeric"
            placeholder="10000"
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.descriptionInput]}
            multiline
            textAlignVertical="top"
            value={description}
            onChangeText={setDescription}
            placeholder="Tell us more about this campaign..."
          />

          {/* THUMBNAIL SECTION */}
          <Text style={styles.label}>Thumbnail</Text>
          <TouchableOpacity style={styles.thumbnailBox}>
            <Ionicons name="image-outline" size={40} color="#ccc" />
          </TouchableOpacity>

          {/* GALLERY SECTION */}
          <Text style={styles.label}>Gallery</Text>
          <View style={styles.galleryContainer}>
            {[1, 2, 3, 4, 5].map((item, index) => (
              <TouchableOpacity key={index} style={styles.galleryBox}>
                <Ionicons name="image-outline" size={24} color="#ccc" />
              </TouchableOpacity>
            ))}
          </View>

          {/* SUBMIT BUTTON */}
          <TouchableOpacity
            style={[styles.submitButton, loading && { opacity: 0.7 }]}
            onPress={handleLaunchCampaign}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Launch Campaign</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default AddNewCampainScreen;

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

  textRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 18,
    paddingHorizontal: responsiveWidth(4),
  },
  backWithText: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  optionIconBox: {
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderColor: "#D9D9D9",
    borderWidth: 1,
    padding: 8,
    marginTop: moderateScale(2),
  },
  screenTitle: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#121212",
    marginBottom: moderateScale(8),
    marginTop: moderateScale(5),
  },

  formContainer: {
    paddingHorizontal: responsiveWidth(6),
    marginTop: moderateScale(15),
  },
  label: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#121212",
    marginBottom: moderateScale(6),
    marginTop: moderateScale(10),
  },
  input: {
    borderWidth: 1,
    borderColor: "#EDEDED",
    borderRadius: 10,
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(8),
    fontSize: moderateScale(14),
    backgroundColor: "#EDEDED",
  },
  descriptionInput: {
    height: responsiveHeight(16),
  },
  thumbnailBox: {
    height: responsiveHeight(17),
    borderWidth: 1,
    borderColor: "#EDEDED",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EDEDED",
    marginBottom: moderateScale(10),
  },
  galleryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: moderateScale(10),
  },
  galleryBox: {
    width: responsiveWidth(16.5),
    height: responsiveWidth(25),
    borderWidth: 1,
    borderColor: "#EDEDED",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EDEDED",
  },
  submitButton: {
    backgroundColor: "#563073",
    paddingVertical: moderateScale(10),
    borderRadius: 10,
    alignItems: "center",
    marginTop: moderateScale(30),
    marginBottom: moderateScale(20),
  },
  submitButtonText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
});
