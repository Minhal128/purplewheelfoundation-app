import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";

import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";

const CheckOutCartScreen = () => {
  const navigation = useNavigation();

  const [cartItems, setCartItems] = useState([
    { id: 1, name: "Custom Shirt", price: 9.99, qty: 1 },
    { id: 2, name: "Retro Vintage Cap", price: 9.99, qty: 1 },
    { id: 3, name: "Retro Vintage Cap", price: 9.99, qty: 1 },
  ]);

  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const [selectedSize, setSelectedSize] = useState("M");

  const increment = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: item.qty + 1 } : item,
      ),
    );
  };

  const decrement = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id && item.qty > 1 ? { ...item, qty: item.qty - 1 } : item,
      ),
    );
  };

  const deleteItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* TOP BAR */}
      <View animation="fadeInDown" duration={800} style={styles.topBar}>
        <TouchableOpacity
          style={styles.optionIconBox}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={moderateScale(18)} color="#000" />
        </TouchableOpacity>

        <Image
          source={require("../../assets/charitywelcome.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <TouchableOpacity onPress={() => navigation.navigate("Admin")}>
          <Image
            source={require("../../assets/menu.png")}
            style={styles.userIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      <View style={{ height: responsiveHeight(3) }} />

      {/* TITLE */}
      <Text animation="fadeIn" duration={800} style={styles.cartTitle}>
        Cart
      </Text>

      {/* CART */}
      {cartItems.map((item, index) => (
        <View
          key={item.id}
          animation="fadeInUp"
          delay={index * 150}
          duration={700}
          style={styles.cartBox}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.itemName}>{item.name}</Text>

            <View style={styles.qtyRow}>
              <TouchableOpacity onPress={() => decrement(item.id)}>
                <Text style={styles.qtyBtn}>-</Text>
              </TouchableOpacity>

              <Text style={styles.qtyCount}>{item.qty}</Text>

              <TouchableOpacity onPress={() => increment(item.id)}>
                <Text style={styles.qtyBtn}>+</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteItem(item.id)}>
                <Ionicons
                  name="trash-outline"
                  size={moderateScale(18)}
                  color="#A40000"
                  style={{ marginLeft: moderateScale(10) }}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.cartLine} />

          <View style={styles.rowBetween}>
            <Text style={styles.amountLabel}>Amount</Text>
            <Text style={styles.amountValue}>${item.price.toFixed(2)}</Text>
          </View>
        </View>
      ))}

      <View style={styles.separator} />

      {/* PRICE AREA */}
      <View animation="fadeInUp" duration={700}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal</Text>
          <Text style={styles.totalValue}>$28.99</Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Shipment</Text>
          <Text style={styles.totalValue}>$6.99</Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { fontWeight: "700" }]}>Total</Text>
          <Text style={[styles.totalValue, { fontWeight: "700" }]}>$36.00</Text>
        </View>
      </View>

      <Text animation="fadeIn" duration={700} style={styles.sizeTitle}>
        Size
      </Text>

      <View animation="fadeInUp" duration={700} style={styles.sizeOuterBox}>
        <View style={styles.sizeContainer}>
          {sizes.map((size) => (
            <TouchableOpacity
              key={size}
              onPress={() => setSelectedSize(size)}
              style={[
                styles.sizeTextWrapper,
                selectedSize === size && styles.sizeActive,
              ]}
            >
              <Text
                style={[
                  styles.sizeText,
                  selectedSize === size && styles.sizeActiveText,
                ]}
              >
                {size}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View animation="fadeInUp" duration={700}>
        <TouchableOpacity style={styles.paymentBtn}>
          <Text style={styles.paymentText}>Payment Method</Text>
          <Ionicons
            name="caret-forward-outline"
            size={moderateScale(18)}
            color="#D9D9D9"
          />
        </TouchableOpacity>
      </View>

      <Text animation="fadeIn" duration={800} style={styles.thankTitle}>
        Thank You for Your Support
      </Text>
      <Text
        animation="fadeIn"
        delay={200}
        duration={800}
        style={styles.thankDesc}
      >
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua.
      </Text>

      {/* CONFIRM */}
      <View animation="bounceIn" duration={900}>
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={() => navigation.navigate("ThankYou")}
        >
          <Text style={styles.confirmText}>Confirm Payment</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: responsiveHeight(5) }} />
    </ScrollView>
  );
};

export default CheckOutCartScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: responsiveWidth(5),
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: responsiveHeight(6),
  },

  optionIconBox: {
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "#D9D9D9",
    padding: 8,
  },

  logo: {
    width: responsiveWidth(30),
    height: responsiveHeight(4),
  },

  userIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
  },

  cartTitle: {
    fontSize: moderateScale(22),
    fontWeight: "700",
    marginBottom: moderateScale(10),
  },

  cartBox: {
    width: "100%",
    backgroundColor: "#F2F2F2",
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    marginTop: moderateScale(10),
    borderWidth: 1.2,
    borderColor: "#563073",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  itemName: {
    fontSize: moderateScale(15),
    fontWeight: "600",
    color: "#000",
  },

  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  qtyBtn: {
    fontSize: moderateScale(20),
    paddingHorizontal: moderateScale(10),
    color: "#000",
  },

  qtyCount: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#000",
  },

  cartLine: {
    height: 1,
    backgroundColor: "#B7B7B7",
    marginVertical: moderateScale(10),
  },

  amountLabel: {
    fontSize: moderateScale(12),
    color: "#121212",
  },

  amountValue: {
    fontSize: moderateScale(12),
    color: "#121212",
  },

  separator: {
    width: "100%",
    height: 1,
    backgroundColor: "#121212",
    marginVertical: moderateScale(15),
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: moderateScale(4),
  },

  totalLabel: {
    fontSize: moderateScale(12),
    color: "#444",
  },

  totalValue: {
    fontSize: moderateScale(12),
    color: "#444",
  },

  sizeTitle: {
    marginTop: moderateScale(15),
    fontSize: moderateScale(13),
    fontWeight: "500",
    color: "#000",
  },

  sizeOuterBox: {
    backgroundColor: "#fff",
    padding: moderateScale(12),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: "#C9A6D6",
    marginTop: moderateScale(10),
  },

  sizeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  sizeTextWrapper: {
    paddingVertical: moderateScale(2),
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(20),
    marginRight: moderateScale(8),
  },

  sizeActive: {
    backgroundColor: "#5A2A86",
  },

  sizeText: {
    fontSize: moderateScale(12),
    color: "#000",
  },

  sizeActiveText: {
    color: "#fff",
  },

  paymentBtn: {
    borderWidth: 1,
    borderColor: "#C9A6D6",
    padding: moderateScale(13),
    borderRadius: moderateScale(10),
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: moderateScale(15),
  },

  paymentText: {
    fontSize: moderateScale(13),
    color: "#000",
  },

  thankTitle: {
    fontSize: moderateScale(17),
    fontWeight: "700",
    marginTop: moderateScale(20),
  },

  thankDesc: {
    marginTop: moderateScale(8),
    fontSize: moderateScale(12),
    color: "#555",
  },

  confirmBtn: {
    backgroundColor: "#4F1A77",
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(14),
    alignItems: "center",
    marginTop: moderateScale(20),
  },

  confirmText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
});
