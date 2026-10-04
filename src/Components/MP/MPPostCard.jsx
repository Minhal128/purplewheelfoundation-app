import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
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

const MPPostCard = ({ data = [] }) => {
  const navigation = useNavigation();

  return (
    <>
      {data.map((item, index) => (
        <View
          key={item._id || index}
          animation="fadeInUp"
          duration={700}
          delay={index * 150}
          style={styles.card}
        >
          {/* USER ROW */}
          <View style={styles.userRow}>
            <View style={styles.userInfo}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("MPCreatorProfile", {
                    creator: item.creator,
                  })
                }
              >
                <Image
                  source={{
                    uri:
                      item.creator && item.creator.avatarUrl
                        ? item.creator.avatarUrl
                        : "https://via.placeholder.com/150",
                  }}
                  style={styles.avatar}
                />
              </TouchableOpacity>
              <View>
                <Text style={styles.name}>
                  {item.creator && item.creator.fullName
                    ? item.creator.fullName
                    : "Unknown User"}
                </Text>
                <Text style={styles.time}>
                  @
                  {item.creator && item.creator.email
                    ? item.creator.email.split("@")[0]
                    : "user"}{" "}
                  ·{" "}
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString()
                    : "Just now"}
                </Text>
              </View>
            </View>
            <Ionicons name="ellipsis-horizontal" size={20} color="#D9D9D9" />
          </View>

          {/* POST IMAGE */}
          <Image
            animation="zoomIn"
            duration={600}
            source={{ uri: item.mediaUrl }}
            style={styles.postImage}
          />

          {/* ACTION ROW */}
          <View style={styles.actionRow}>
            <View style={styles.actionItem}>
              <Text style={styles.count}>{item.likesCount}</Text>
              <Ionicons name="heart" size={18} color="#59307A" />
            </View>

            <View style={styles.actionItem}>
              <Text style={styles.count}>{item.commentsCount}</Text>
              <Ionicons name="chatbubble-outline" size={18} color="#59307A" />
            </View>

            <View style={styles.actionItem}>
              <Text style={styles.count}>{item.sharesCount}</Text>
              <Ionicons name="share-social-outline" size={18} color="#59307A" />
            </View>

            <View style={styles.actionItem}>
              <Text style={styles.count}>{item.viewsCount}</Text>
              <Ionicons name="stats-chart" size={18} color="#59307A" />
            </View>
          </View>

          {/* DESCRIPTION */}
          <Text style={styles.desc}>
            {item.caption}{" "}
            {item.tags && item.tags.length > 0
              ? item.tags.map((tag) => (
                  <Text key={tag} style={styles.tag}>
                    #{tag}{" "}
                  </Text>
                ))
              : null}
          </Text>

          {/* COMMENT */}
          <View animation="fadeInUp" delay={300}>
            <TextInput
              placeholder="Comment something nice..."
              placeholderTextColor="#999"
              style={styles.commentInput}
            />
          </View>
        </View>
      ))}

      <View style={styles.bottomSpace} />
    </>
  );
};

export default MPPostCard;

const styles = StyleSheet.create({
  card: {
    marginTop: moderateScale(20),
    paddingHorizontal: responsiveWidth(5),
  },

  userRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: moderateScale(12),
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: 22,
    marginRight: 10,
    resizeMode: "contain",
    borderColor: "#301B69",
    borderWidth: 1,
  },

  name: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: "#121212",
  },

  time: {
    fontSize: moderateScale(11),
    color: "#888",
  },

  postImage: {
    width: "100%",
    height: responsiveHeight(35),
    borderRadius: 18,
    marginBottom: moderateScale(14),
  },

  actionRow: {
    flexDirection: "row",
    marginBottom: moderateScale(10),
    gap: moderateScale(10),
  },

  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  count: {
    fontSize: moderateScale(14),
    color: "#121212",
    fontWeight: "600",
  },

  desc: {
    fontSize: moderateScale(12),
    color: "#333",
    marginBottom: moderateScale(10),
    lineHeight: 18,
  },

  tag: {
    color: "#9670FF",
    fontWeight: "600",
  },

  commentInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(14),
    fontSize: moderateScale(12),
    color: "#121212",
  },

  bottomSpace: {
    height: moderateScale(120),
  },
});
