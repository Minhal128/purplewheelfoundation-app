import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { moderateScale } from 'react-native-size-matters';
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import * as Animatable from "react-native-animatable";
import MPHomeStack from "../../Components/MP/MPHomeStack";
import SavedPostStack from "../../Components/MP/SavedPostStack";
import ExploreStack from "../../Components/MP/ExploreStack";
import AddPostStack from "../../Components/MP/AddPostStack";
import MPAccountStack from "../../Components/MP/MPAccountStack";

const Tab = createBottomTabNavigator();

const SmoothTab = ({ focused, children }) => {
  return (
    <View
      animation={focused ? "zoomIn" : "fadeIn"}
      duration={600}
      useNativeDriver
      style={styles.tabItem}
    >
      {children}
    </View>
  );
};

const MPBottomTabsScreen = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      {/* HOME */}
      <Tab.Screen
        name="Home"
        component={MPHomeStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/mp/homeactive.png")
                    : require("../../assets/icons/mp/homeinactive.png")
                }
                style={styles.icon}
              />
            </SmoothTab>
          ),
        }}
      />

      {/* EXPLORE */}
      <Tab.Screen
        name="Explore"
        component={ExploreStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/mp/exploreactive.png")
                    : require("../../assets/icons/mp/explorinactive.png")
                }
                style={styles.icon}
              />
            </SmoothTab>
          ),
        }}
      />

      <Tab.Screen
        name="Create"
        component={AddPostStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.centerButton,
                focused && styles.centerButtonActive,
              ]}
            >
              <Text style={[styles.plus, focused && styles.plusActive]}>+</Text>
            </View>
          ),
        }}
      />

      {/* SAVE */}
      <Tab.Screen
        name="Events"
        component={SavedPostStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/mp/saveactive.png")
                    : require("../../assets/icons/mp/saveinactive.png")
                }
                style={styles.saveIcon}
              />
            </SmoothTab>
          ),
        }}
      />

      {/* PROFILE */}
      <Tab.Screen
        name="Profile"
        component={MPAccountStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/mp/accountactive.png")
                    : require("../../assets/icons/mp/accountinactive.png")
                }
                style={styles.icon}
              />
            </SmoothTab>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MPBottomTabsScreen;

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    bottom: moderateScale(40),
    left: moderateScale(15),
    right: moderateScale(15),
    height: responsiveHeight(7),
    backgroundColor: "#E5E1DD",
    borderRadius: moderateScale(40),
    alignItems: "center",
    marginHorizontal: moderateScale(15),
    paddingTop: moderateScale(9),
    paddingHorizontal: moderateScale(5),
  },

  tabItem: {
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  icon: {
    width: responsiveWidth(8),
    height: responsiveHeight(4),
    resizeMode: "contain",
  },

  saveIcon: {
    width: responsiveWidth(8),
    height: responsiveHeight(3.5),
    resizeMode: "contain",
  },

  centerButton: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(40),
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 12,
  },

  centerButtonActive: {
    backgroundColor: "#4B2E83",
  },

  plus: {
    color: "#4B2E83",
    fontSize: moderateScale(45),
    fontWeight: "400",
    marginTop: -6,
  },

  plusActive: {
    color: "#FFFFFF",
  },
});
