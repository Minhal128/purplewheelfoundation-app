import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { moderateScale } from 'react-native-size-matters';
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import * as Animatable from "react-native-animatable";
import CharityHomeScreen from "./CharityHomeScreen";
import HomeStack from "../../Components/Charity/CharityHomeStack";
import MerchandiseScreen from "./MerchandiseScreen";
import MerchandiseStack from "../../Components/Charity/MerchandiseStack";
import StoryStack from "../../Components/Charity/StoryStack";
import SponsersScreen from "./SponsersScreen";

const Tab = createBottomTabNavigator();

const SmoothTab = ({ focused, children }) => {
  return (
    <View
      animation={focused ? "zoomIn" : "fadeIn"}
      duration={1000}
      easing="ease-in-out"
      useNativeDriver
      style={[styles.tabItem, focused && styles.activeTab]}
    >
      {children}
    </View>
  );
};

const CharityBottomTabs = () => {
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
        component={HomeStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/charity/home.png")
                    : require("../../assets/icons/charity/home.png")
                }
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  focused ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                Home
              </Text>
            </SmoothTab>
          ),
        }}
      />

      {/* Stories */}
      <Tab.Screen
        name="Explore"
        component={StoryStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/charity/stories.png")
                    : require("../../assets/icons/charity/stories.png")
                }
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  focused ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                Stories
              </Text>
            </SmoothTab>
          ),
        }}
      />

      {/* Merchandise */}
      <Tab.Screen
        name="Library"
        component={MerchandiseStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/charity/merchen.png")
                    : require("../../assets/icons/charity/merchen.png")
                }
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  focused ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                Merchandise
              </Text>
            </SmoothTab>
          ),
        }}
      />

      {/* Sponsors */}
      <Tab.Screen
        name="Events"
        component={SponsersScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/charity/spponser.png")
                    : require("../../assets/icons/charity/spponser.png")
                }
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  focused ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                Sponsors
              </Text>
            </SmoothTab>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default CharityBottomTabs;

const styles = StyleSheet.create({
  tabBar: {
    height: responsiveHeight(12),
    backgroundColor: "#1D072E",
    borderTopWidth: 0,
    elevation: 5,
    paddingTop: moderateScale(23),
    paddingHorizontal: moderateScale(10),
    borderTopLeftRadius: moderateScale(10),
    borderTopRightRadius: moderateScale(10),
  },
  tabItem: {
    width: responsiveWidth(17),
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
  activeTab: {
    backgroundColor: "#9253C1",
    borderRadius: moderateScale(50),
    borderWidth: moderateScale(2),
    paddingVertical: moderateScale(14),
    height: moderateScale(73),
    width: moderateScale(73),
  },
  icon: {
    width: responsiveWidth(6),
    height: responsiveHeight(3.2),
    resizeMode: "contain",
  },
  label: {
    fontSize: moderateScale(8),
    fontFamily: "PlusJakartaSans-SemiBold",
  },
  activeLabel: {
    color: "#FFFFFF",
    fontFamily: "PlusJakartaSans-SemiBold",
  },
  inactiveLabel: {
    color: "#93989D",
    fontFamily: "PlusJakartaSans-SemiBold",
  },
});
