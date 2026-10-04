import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";

import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { moderateScale } from "react-native-size-matters";

import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";

const MerchandiseDetailsScreen = () => {
  const navigation = useNavigation();

  const sizes = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  const colors = ["#FF4D4D", "#000", "#6A0DAD", "#128CE3", "#FFC300"];

  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState("#FF4D4D");
  const [qty, setQty] = useState(1);
  const [colorModalVisible, setColorModalVisible] = useState(false);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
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

        <View style={styles.rightIcons}>
          <TouchableOpacity
            onPress={() => navigation.navigate("AccountSettings")}
          >
            <Image
              source={require("../../assets/profileicon.png")}
              style={styles.userIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("Admin")}>
            <Image
              source={require("../../assets/menu.png")}
              style={styles.menuIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      <Image
        animation="zoomIn"
        duration={900}
        source={require("../../assets/p1.png")}
        style={styles.productImage}
      />

      <View animation="fadeInUp" duration={900} style={styles.rowBetween}>
        <Text style={styles.title}>Custom Shirt</Text>

        <TouchableOpacity style={styles.cartBtn}>
          <Text style={styles.cartBtnText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.horizontalLine} />

      <View style={styles.rowBetween}>
        {/* SIZE */}
        <View animation="fadeInUp" duration={900} style={{ width: "68%" }}>
          <Text style={styles.label}>Size</Text>

          <View style={styles.sizeOuterBox}>
            {sizes.map((size) => (
              <TouchableOpacity
                key={size}
                onPress={() => setSelectedSize(size)}
                style={[
                  styles.sizeItem,
                  selectedSize === size && styles.sizeItemActive,
                ]}
              >
                <Text
                  style={[
                    styles.sizeItemText,
                    selectedSize === size && styles.sizeItemTextActive,
                  ]}
                >
                  {size}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View animation="fadeInRight" duration={900} style={{ width: "28%" }}>
          <Text style={styles.label}>Color</Text>

          <TouchableOpacity
            style={styles.colorSelectBox}
            onPress={() => setColorModalVisible(true)}
          >
            <View
              style={[
                styles.colorPreviewCircle,
                { backgroundColor: selectedColor },
              ]}
            />
            <Ionicons name="chevron-down-outline" size={18} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        transparent
        visible={colorModalVisible}
        animationType="fade"
        onRequestClose={() => setColorModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View animation="zoomIn" duration={400} style={styles.modalBox}>
            <Text style={styles.modalTitle}>Select Color</Text>

            {colors.map((color) => (
              <TouchableOpacity
                key={color}
                style={styles.modalColorRow}
                onPress={() => {
                  setSelectedColor(color);
                  setColorModalVisible(false);
                }}
              >
                <View
                  style={[styles.modalColorCircle, { backgroundColor: color }]}
                />

                {selectedColor === color && (
                  <Ionicons name="checkmark" size={20} color="#000" />
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setColorModalVisible(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Text style={[styles.label, { marginTop: responsiveHeight(2) }]}>
        Qty
      </Text>

      <View animation="bounceIn" duration={900} style={styles.qtyBox}>
        <TouchableOpacity
          style={styles.qtyPlusBtn}
          onPress={() => qty > 1 && setQty(qty - 1)}
        >
          <Ionicons name="remove" size={moderateScale(16)} color="#000" />
        </TouchableOpacity>

        <Text style={styles.qtyText}>{qty}</Text>

        <TouchableOpacity
          style={styles.qtyPlusBtn}
          onPress={() => setQty(qty + 1)}
        >
          <Ionicons name="add" size={moderateScale(16)} color="#000" />
        </TouchableOpacity>
      </View>

      <View animation="fadeInUp" duration={900} style={styles.detailsRow}>
        <Text style={styles.detailsHeading}>Details</Text>
        <View style={styles.detailsLine} />
      </View>

      <Text animation="fadeInUp" duration={1000} style={styles.detailsText}>
        Support our cause with this high-quality custom merchandise. All
        proceeds go directly towards funding our community development and
        outreach programs.
      </Text>

      <View animation="fadeInUp" duration={900} style={styles.amountRow}>
        <Text style={styles.amountLabel}>Amount</Text>
        <Text style={styles.amountValue}>$9.99</Text>
      </View>

      <View animation="fadeInUp" duration={900} style={styles.twoBtnRow}>
        <TouchableOpacity
          style={[styles.bigBtn, { width: "48%" }]}
          onPress={() => navigation.navigate("CheckOutCart")}
        >
          <Text style={styles.bigBtnText}>Check Out</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.bigBtn, { width: "48%" }]}>
          <Text style={styles.bigBtnText}>See Cart</Text>
        </TouchableOpacity>
      </View>

      <View animation="fadeInUp" duration={900}>
        <TouchableOpacity style={styles.bigBtnOutline}>
          <Text style={styles.bigBtnOutlineText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: responsiveHeight(4) }} />
    </ScrollView>
  );
};

export default MerchandiseDetailsScreen;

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

  logo: {
    width: responsiveWidth(30),
    height: responsiveHeight(4),
  },

  userIcon: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: moderateScale(50),
  },
  menuIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(14),
  },

  optionIconBox: {
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#D9D9D9",
    borderWidth: 1,
    padding: 8,
  },

  productImage: {
    width: "100%",
    height: responsiveHeight(50),
    borderRadius: moderateScale(14),
    marginTop: responsiveHeight(3),
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: moderateScale(15),
  },

  horizontalLine: {
    height: 1.2,
    backgroundColor: "#121212",
    marginTop: moderateScale(20),
  },

  title: {
    fontSize: moderateScale(25),
    fontWeight: "700",
    color: "#000",
  },

  cartBtn: {
    backgroundColor: "#4F1A77",
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(20),
  },

  cartBtnText: {
    color: "#fff",
    fontSize: moderateScale(13),
    fontWeight: "600",
  },

  label: {
    marginTop: responsiveHeight(1),
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#000",
  },

  sizeOuterBox: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderWidth: 1,
    borderColor: "#121212",
    padding: moderateScale(8),
    marginTop: responsiveHeight(1),
    borderRadius: 8,
  },

  sizeItem: {
    paddingVertical: moderateScale(2),
    paddingHorizontal: moderateScale(4),
    marginRight: moderateScale(5.5),
    borderRadius: moderateScale(20),
  },

  sizeItemActive: {
    backgroundColor: "#4F1A77",
  },

  sizeItemText: {
    fontSize: moderateScale(13),
    color: "#000",
  },

  sizeItemTextActive: {
    color: "#fff",
    fontWeight: "700",
  },

  colorSelectBox: {
    borderWidth: 1,
    borderColor: "#D9D9D9",
    padding: moderateScale(9),
    flexDirection: "row",
    alignItems: "center",
    marginTop: responsiveHeight(1),
    justifyContent: "space-between",
    borderRadius: 8,
  },

  colorPreviewCircle: {
    width: 22,
    height: 22,
    borderRadius: 20,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "#00000088",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "75%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 15,
  },

  modalColorRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },

  modalColorCircle: {
    width: 28,
    height: 28,
    borderRadius: 20,
    marginRight: 12,
  },

  modalCloseBtn: {
    marginTop: 15,
    alignSelf: "center",
  },

  modalCloseText: {
    fontSize: 16,
    color: "#4F1A77",
    fontWeight: "700",
  },

  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 5,
    marginTop: 10,
    width: responsiveWidth(28),
    justifyContent: "space-between",
    borderColor: "#999",
  },

  qtyText: {
    fontSize: moderateScale(15),
    fontWeight: "700",
  },

  qtyPlusBtn: {
    width: moderateScale(28),
    height: moderateScale(28),
    justifyContent: "center",
    alignItems: "center",
  },

  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: responsiveHeight(2),
  },

  detailsLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#121212",
    marginLeft: moderateScale(10),
  },

  detailsHeading: {
    fontSize: moderateScale(16),
    fontWeight: "700",
  },

  detailsText: {
    marginTop: moderateScale(6),
    fontSize: moderateScale(13),
    color: "#555",
  },

  amountRow: {
    marginTop: responsiveHeight(2.5),
    flexDirection: "row",
    justifyContent: "space-between",
  },

  amountLabel: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#000",
  },

  amountValue: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#000",
  },

  twoBtnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: responsiveHeight(1.5),
  },

  bigBtn: {
    backgroundColor: "#4F1A77",
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(14),
    alignItems: "center",
  },

  bigBtnText: {
    color: "#fff",
    fontSize: moderateScale(15),
    fontWeight: "700",
  },

  bigBtnOutline: {
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(14),
    marginTop: responsiveHeight(1.5),
    alignItems: "center",
    backgroundColor: "#4F1A77",
  },

  bigBtnOutlineText: {
    color: "#fff",
    fontSize: moderateScale(15),
    fontWeight: "700",
  },
});
