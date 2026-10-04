import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { moderateScale } from 'react-native-size-matters';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useNavigation } from '@react-navigation/native';

const AdminDashboardScreen = () => {
  const navigation = useNavigation();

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
              <Text style={styles.screenTitle}>Admin Dashboard</Text>

              <TouchableOpacity
                style={styles.dashboardItemTouchable}
                onPress={() => navigation.navigate("AddNewCampain")}
              >
                <Text style={styles.dashboardItemText}>Add Campaigns</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.dashboardItemTouchable}>
                <Text style={styles.dashboardItemText}>Closed Campaigns</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.dashboardItemTouchable}>
                <Text style={styles.dashboardItemText}>Active Campaigns</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dashboardItemTouchable}
                onPress={() => navigation.navigate("DonationCheckout")}
              >
                <Text style={styles.dashboardItemText}>My Donations</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dashboardItemTouchable}
                onPress={() => navigation.navigate("SiwtchTabs")}
              >
                <Text style={styles.dashboardItemText}>Switch Tabs</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default AdminDashboardScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginTop: moderateScale(45),
  },
  topLogo: { width: 110, height: 35, resizeMode: 'contain' },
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
  dashboardItemTouchable: {
    marginBottom: moderateScale(6),
  },
  dashboardItemText: {
    fontSize: moderateScale(16),
    color: "#121212",
    fontWeight: "500",
  },
});
