import React, { useState, useEffect } from "react";
import { BASE_URL } from "../../config/api";
import Toast from "react-native-toast-message";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
} from "react-native";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import * as Animatable from "react-native-animatable";
import { useNavigation } from "@react-navigation/native";

const MerchandiseScreen = () => {
  const navigation = useNavigation();
  const categories = ["Shirts", "Pants", "Hats", "Souvenir"];
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/charity/merchandise`);
      const data = await res.json();
      if (res.ok && data.data) {
        setProducts(data.data);
      }
    } catch (err) {
      console.error(err);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to load merchandise",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item, index }) => (
    <View
      animation="zoomIn"
      duration={600}
      delay={index * 150}
      style={styles.card}
    >
      <View style={styles.imageWrapper}>
        <TouchableOpacity
          onPress={() => navigation.navigate("MerchandiseDetail")}
        >
          <Image
            source={
              item.image ? { uri: item.image } : require("../../assets/p1.png")
            }
            style={styles.productImage}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.cartOverlay}>
          <Text style={styles.cartOverlayText}>Add To Cart</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.productName}>{item.name}</Text>
      <Text style={styles.productPrice}>{item.price}</Text>
    </View>
  );

  return (
    <View animation="fadeIn" duration={800} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View animation="fadeInDown" duration={800} style={styles.topBar}>
          <Image
            source={require("../../assets/charitywelcome.png")}
            style={styles.topLogo}
          />
          <View style={styles.rightIcons}>
            <TouchableOpacity onPress={() => navigation.navigate('Notification')}>
              <Image
                source={require("../../assets/not.png")}
                style={styles.notificationImage}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate("AccountSettings")}
            >
              <Image
                source={require("../../assets/profileicon.png")}
                style={styles.profileImage}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Toast.show({
                  type: "info",
                  text1: "Admin Access Required",
                  text2: "Please use the web panel to manage content.",
                });
              }}
            >
              <Image
                source={require("../../assets/menu.png")}
                style={styles.iconSmall}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View animation="fadeInLeft" duration={800} delay={200}>
          <View style={styles.searchBar}>
            <TextInput
              placeholder="Search..."
              placeholderTextColor="#BFBFBF"
              style={styles.searchInput}
            />
            <Ionicons name="search" size={20} color="#121212" />
          </View>
        </View>

        <View style={styles.categoryRow}>
          {categories.map((item, index) => (
            <View
              key={index}
              animation="fadeInUp"
              duration={700}
              delay={index * 150}
            >
              <TouchableOpacity style={styles.categoryButton}>
                <Text style={styles.categoryText}>{item}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View
          animation="fadeInRight"
          duration={800}
          delay={200}
          style={styles.headingRow}
        >
          <Text style={styles.heading}>Buy for a Cause</Text>

          <View style={styles.headingLine} />

          <TouchableOpacity>
            <Ionicons
              name="cart-outline"
              size={22}
              style={{ marginTop: moderateScale(5) }}
              color="#121212"
            />
          </TouchableOpacity>
        </View>

        {loading ? (
          <Text style={{ textAlign: "center", marginTop: 20 }}>Loading...</Text>
        ) : products.length === 0 ? (
          <View style={{ marginTop: moderateScale(40), alignItems: "center" }}>
            <Text
              style={{
                fontSize: moderateScale(16),
                color: "#777",
                textAlign: "center",
              }}
            >
              No admin had upload anything
            </Text>
          </View>
        ) : (
          <FlatList
            data={products}
            renderItem={renderItem}
            keyExtractor={(item, index) =>
              item._id?.toString() || index.toString()
            }
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={{
              justifyContent: "space-between",
              paddingHorizontal: responsiveWidth(4),
            }}
          />
        )}

        <View style={{ height: moderateScale(30) }} />
      </ScrollView>
    </View>
  );
};

export default MerchandiseScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(5.5),
  },
  topLogo: { width: 110, height: 35, resizeMode: "contain" },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(14),
  },
  notificationImage: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    resizeMode: "contain",
    marginTop: moderateScale(10),
  },
  profileImage: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: moderateScale(50),
    resizeMode: "contain",
    marginTop: moderateScale(10),
  },
  iconSmall: {
    width: moderateScale(20),
    height: moderateScale(20),
    resizeMode: "contain",
    marginTop: moderateScale(10),
  },

  searchBar: {
    marginTop: moderateScale(15),
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: responsiveWidth(5),
    borderRadius: moderateScale(40),
    paddingHorizontal: moderateScale(10),
    borderColor: "#121212",
    borderWidth: 1,
  },

  searchInput: {
    flex: 1,
    marginLeft: moderateScale(8),
    fontSize: moderateScale(14),
  },

  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: moderateScale(15),
    paddingHorizontal: responsiveWidth(5),
  },

  categoryButton: {
    borderColor: "#121212",
    paddingHorizontal: moderateScale(18),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(20),
    borderWidth: 1,
  },

  categoryText: {
    color: "#563073",
    fontWeight: "600",
    fontSize: moderateScale(13),
  },

  headingRow: {
    marginTop: moderateScale(20),
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
    marginBottom: moderateScale(10),
  },

  heading: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#000",
  },

  headingLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#121212",
    marginHorizontal: moderateScale(10),
    marginTop: moderateScale(4),
  },

  card: {
    backgroundColor: "#fff",
    width: responsiveWidth(45),
    borderRadius: moderateScale(12),
    marginTop: moderateScale(10),
  },

  imageWrapper: {
    position: "relative",
    width: "100%",
    height: responsiveHeight(28),
  },

  productImage: {
    width: "100%",
    height: "100%",
    borderRadius: moderateScale(12),
    resizeMode: "cover",
    borderColor: "#121212",
    borderWidth: 2,
  },

  cartOverlay: {
    position: "absolute",
    bottom: 8,
    left: "15%",
    right: "15%",
    backgroundColor: "#563073",
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(20),
    alignItems: "center",
  },

  cartOverlayText: {
    color: "#fff",
    fontSize: moderateScale(12),
    fontWeight: "500",
  },

  productName: {
    marginTop: moderateScale(8),
    textAlign: "center",
    fontSize: moderateScale(14),
    fontWeight: "400",
    color: "#121212",
  },

  productPrice: {
    fontSize: moderateScale(12),
    textAlign: "center",
    color: "#121212",
    marginTop: moderateScale(3),
    marginBottom: moderateScale(10),
  },
});
