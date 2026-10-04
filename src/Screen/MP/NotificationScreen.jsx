import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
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





const NotificationScreen = () => {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const response = await fetch(`${BASE_URL}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok && data.data && data.data.notifications) {
        setNotifications(data.data.notifications);
      } else {
        setNotifications([]);
      }
    } catch (e) {
      console.log('Error fetching notifications:', e);
      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const recent = notifications.filter(n => {
    const hours = (new Date() - new Date(n.createdAt)) / 36e5;
    return hours < 24;
  });

  const old = notifications.filter((n) => {
    const hours = (new Date() - new Date(n.createdAt)) / 36e5;
    return hours >= 24;
  });

  const formatTime = (date) => {
    const diff = (new Date() - new Date(date)) / 1000;
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return new Date(date).toLocaleDateString();
  };

  const handlePress = (item) => {
    if (item.post) {
      navigation.navigate('PostDetail', { post: item.post, postId: item.post._id });
    }
  };

  const renderItem = (item, index) => (
    <View animation="fadeInUp" duration={500} delay={index * 100} key={item._id}>
      <TouchableOpacity
        style={styles.notificationRow}
        onPress={() => handlePress(item)}>
        <Image
          source={{
            uri: item.actor?.avatarUrl || "https://via.placeholder.com/150",
          }}
          style={styles.avatar}
        />
        <View style={styles.textContainer}>
          <Text style={styles.notificationText}>
            <Text style={styles.boldText}>{item.actor?.fullName || 'Someone'}</Text> {item.text}
          </Text>
          <Text style={styles.timeText}>{formatTime(item.createdAt)}</Text>
        </View>
        {item.post?.mediaUrl && (
          <Image source={{ uri: item.post.mediaUrl }} style={styles.postThumbnail} />
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* TOP BAR */}
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#59307A" />
          </TouchableOpacity>
          <Image source={logoImage} style={styles.logoImage} />
        </View>
        <Ionicons name="notifications" size={24} color="#59307A" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {notifications.length > 0 && (
            <TouchableOpacity onPress={() => setNotifications([])}>
              <Text style={styles.clearAll}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#59307A" style={{ marginTop: 50 }} />
        ) : (
          <>
            {/* RECENT */}
            {recent.length > 0 && (
              <>
                <View style={styles.sectionRow}>
                  <Text style={styles.sectionHeading}>Recent</Text>
                  <View style={styles.horizontalLine} />
                </View>
                {recent.map((item, index) => renderItem(item, index))}
              </>
            )}

            {/* OLD */}
            {old.length > 0 && (
              <>
                <View style={styles.sectionRow}>
                  <Text style={styles.sectionHeading}>Earlier</Text>
                  <View style={styles.horizontalLine} />
                </View>
                {old.map((item, index) => renderItem(item, index + recent.length))}
              </>
            )}

            {notifications.length === 0 && (
              <View style={styles.emptyContainer}>
                <Ionicons name="notifications-off-outline" size={60} color="#ddd" />
                <Text style={styles.emptyText}>No notifications yet</Text>
              </View>
            )}
          </>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

export default NotificationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    paddingTop: moderateScale(50),
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    marginRight: 10,
  },
  logoImage: {
    width: moderateScale(80),
    height: moderateScale(30),
    resizeMode: "contain",
  },
  headerRow: {
    paddingHorizontal: responsiveWidth(5),
    marginTop: 20,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#301B69',
  },
  clearAll: {
    fontSize: moderateScale(13),
    color: '#59307A',
    fontWeight: '600',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginHorizontal: responsiveWidth(5),
    marginBottom: 10,
  },
  sectionHeading: {
    fontSize: moderateScale(14),
    fontWeight: 'bold',
    color: '#888',
    marginRight: 10,
  },
  horizontalLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#eee',
  },
  notificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(5),
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f9f9f9',
  },
  avatar: {
    width: moderateScale(45),
    height: moderateScale(45),
    borderRadius: 22.5,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  textContainer: {
    flex: 1,
  },
  notificationText: {
    fontSize: moderateScale(13),
    color: '#333',
    lineHeight: 18,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#000',
  },
  timeText: {
    fontSize: moderateScale(11),
    color: '#999',
    marginTop: 4,
  },
  postThumbnail: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginLeft: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: '#888',
    marginTop: 10,
    fontSize: 16,
  },
});
