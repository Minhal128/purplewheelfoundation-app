import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { moderateScale } from 'react-native-size-matters';
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import * as Animatable from "react-native-animatable";
import EntertainmentHomeScreen from "./EntertainmentHomeScreen";
import EntertainmentNavigationStack from "../../Components/Entertainment/EntertainmentNavigationStack";
import LibraryStack from "../../Components/Entertainment/LibraryStack";
import EventsScreen from "./EventsScreen";
import SwitchScreen from "./SwitchScreen";
import EventStack from "../../Components/Entertainment/EventStack";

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

const EntertainmentBottomTabs = () => {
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
        component={EntertainmentHomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/homeactive.png")
                    : require("../../assets/icons/homeinactive.png")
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

      {/* EXPLORE */}
      <Tab.Screen
        name="Explore"
        component={EntertainmentNavigationStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/exploractive.png")
                    : require("../../assets/icons/explorinactive.png")
                }
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  focused ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                Explore
              </Text>
            </SmoothTab>
          ),
        }}
      />

      {/* LIBRARY */}
      <Tab.Screen
        name="Library"
        component={LibraryStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/musicactive.png")
                    : require("../../assets/icons/musicinactive.png")
                }
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  focused ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                Library
              </Text>
            </SmoothTab>
          ),
        }}
      />

      {/* EVENTS */}
      <Tab.Screen
        name="Events"
        component={EventStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={
                  focused
                    ? require("../../assets/icons/eventsactive.png")
                    : require("../../assets/icons/eventsinactive.png")
                }
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  focused ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                Events
              </Text>
            </SmoothTab>
          ),
        }}
      />

      {/* SWITCH */}
      <Tab.Screen
        name="Switch"
        component={SwitchScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <SmoothTab focused={focused}>
              <Image
                source={require("../../assets/icons/switch.png")}
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  focused ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                Switch
              </Text>
            </SmoothTab>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default EntertainmentBottomTabs;

const styles = StyleSheet.create({
  tabBar: {
    height: responsiveHeight(12),
    backgroundColor: "#121212",
    borderTopWidth: 0,
    elevation: 5,
    paddingTop: moderateScale(20),
    paddingHorizontal: moderateScale(10),
  },
  tabItem: {
    width: responsiveWidth(17),
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
  activeTab: {
    backgroundColor: "#FD0202",
    borderRadius: moderateScale(10),
    borderWidth: moderateScale(2),
    paddingVertical: moderateScale(14),
    height: moderateScale(65),
    width: moderateScale(70),
  },
  icon: {
    width: responsiveWidth(5),
    height: responsiveHeight(3),
    resizeMode: "contain",
  },
  label: {
    fontSize: moderateScale(11),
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
