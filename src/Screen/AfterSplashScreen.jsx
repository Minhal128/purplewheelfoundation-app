import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  SafeAreaView,
  ScrollView,
  BackHandler,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { moderateScale } from 'react-native-size-matters';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import LogoPng from '../../assets/Logos/Group 82.png';

export default function AfterSplashScreen({ navigation }) {
  useEffect(() => {
    const backAction = () => {
      Alert.alert('Hold on!', 'Are you sure you want to exit the app?', [
        {
          text: 'Cancel',
          onPress: () => null,
          style: 'cancel',
        },
        { text: 'YES', onPress: () => BackHandler.exitApp() },
      ]);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ImageBackground
        source={require('../assets/cover.png')}
        style={styles.bg}
        resizeMode="cover">
        <View style={styles.centerImageContainer}>
          <TouchableOpacity
            style={styles.backIcon}
            onPress={() => navigation.navigate('Signin')}>
            <MaterialCommunityIcons name="arrow-left" size={moderateScale(24)} color="#000" />
          </TouchableOpacity>
          <Image
            source={require('../assets/center.png')}
            style={styles.centerImage}
            resizeMode="contain"
          />
        </View>

        {/* CARD */}
        <View
          animation="slideInUp"
          duration={900}
          style={styles.card}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>
              Choose Your Journey Entertainment or Purpose
            </Text>

            <View style={{ marginTop: moderateScale(20) }}>
              {/* CARD 1 */}
              <TouchableOpacity style={styles.bgCardContainer}>
                <View animation="fadeInUp" duration={800}>
                  <ImageBackground
                    source={require('../assets/splashfirst.png')}
                    style={styles.bgCard}
                    imageStyle={styles.fullImage}>
                    <LinearGradient
                      colors={[
                        'rgba(0,0,0,0)',
                        'rgba(0,0,0,0.15)',
                        'rgba(0,0,0,0.45)',
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={styles.gradientOverlay}
                    />

                    <Image
                      animation="fadeInDown"
                      duration={700}
                      source={require('../assets/first.png')}
                      style={styles.topSmallImage}
                    />

                    <View style={styles.cardContent}>
                      <Text
                        animation="fadeIn"
                        duration={700}
                        style={styles.cardTitle}>
                        Music that hits right
                      </Text>

                      <View animation="bounceIn" duration={800}>
                        <TouchableOpacity
                          style={[
                            styles.smallBtn,
                            { backgroundColor: '#FD0202' },
                          ]}
                          onPress={() =>
                            navigation.navigate('EnterTainmentWelcome')
                          }>
                          <Text style={styles.smallBtnText}>
                            Enter Entertainment
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>

              {/* CARD 2 */}
              <TouchableOpacity style={styles.bgCardContainer}>
                <View animation="fadeInUp" duration={900} delay={50}>
                  <ImageBackground
                    source={require('../assets/splashsecond.png')}
                    style={styles.bgCard}
                    imageStyle={styles.fullImage}>
                    <LinearGradient
                      colors={[
                        'rgba(0,0,0,0)',
                        'rgba(0,0,0,0.15)',
                        'rgba(0,0,0,0.45)',
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={styles.gradientOverlay}
                    />

                    <Image
                      animation="fadeInDown"
                      duration={700}
                      source={require('../assets/chosecharity.png')}
                      style={styles.topSmallImageSecond}
                    />

                    <View style={styles.cardContent}>
                      <Text
                        animation="fadeIn"
                        duration={700}
                        style={styles.cardTitle}>
                        Donate & Build{'\n'}Someone’s Life
                      </Text>

                      <View animation="bounceIn" duration={800}>
                        <TouchableOpacity
                          style={[
                            styles.smallBtn,
                            { backgroundColor: '#563073' },
                          ]}
                          onPress={() => navigation.navigate('CharityWelcome')}>
                          <Text style={styles.smallBtnText}>Enter Everything Everything</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>

              {/* CARD 3 */}
              <TouchableOpacity style={styles.bgCardContainer}>
                <View
                  animation="fadeInUp"
                  duration={950}
                  delay={100}>
                  <ImageBackground
                    source={require('../assets/splashthird.png')}
                    style={styles.bgCard}
                    imageStyle={styles.fullImage}>
                    <LinearGradient
                      colors={[
                        'rgba(0,0,0,0)',
                        'rgba(0,0,0,0.20)',
                        'rgba(0,0,0,0.50)',
                      ]}
                      start={{ x: 1, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={styles.gradientOverlay}
                    />

                    <View
                      animation="fadeInDown"
                      duration={700}
                      style={styles.topSmallImageThird}>
                      <Image source={LogoPng} style={{ width: '100%', height: '100%', resizeMode: 'contain' }} />
                    </View>

                    <View style={styles.cardContent}>
                      <Text
                        animation="fadeIn"
                        duration={700}
                        style={styles.cardTitle}>
                        Check out the{'\n'}Content from around the world
                      </Text>

                      <View animation="bounceIn" duration={800}>
                        <TouchableOpacity
                          style={[
                            styles.smallBtn,
                            { backgroundColor: '#563073' },
                          ]}
                          onPress={() => navigation.navigate('MPWelcome')}>
                          <Text style={styles.smallBtnText}>
                            Enter Ether Blog & Content
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.sendBtn}
              onPress={() => navigation.navigate('AccountSettings')}>
              <Text style={styles.sendText}>Account Settings</Text>
            </TouchableOpacity>

            <Text style={styles.helperText}>
              Powered by Purple Wheels Foundation
            </Text>
          </ScrollView>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },

  centerImageContainer: {
    position: 'absolute',
    top: responsiveHeight(9),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(20),
    zIndex: 1,
  },

  backIcon: {
    position: 'absolute',
    left: moderateScale(20),
    backgroundColor: 'white',
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },

  centerImage: {
    width: responsiveWidth(50),
    height: responsiveHeight(4),
  },

  card: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: moderateScale(30),
    borderTopRightRadius: moderateScale(30),
    marginTop: responsiveHeight(16),
    paddingHorizontal: moderateScale(18),
    paddingTop: moderateScale(20),
  },

  title: {
    fontSize: moderateScale(24),
    color: '#000',
    fontFamily: 'PlusJakartaSans-Bold',
  },

  bgCardContainer: {
    width: '100%',
    marginBottom: moderateScale(16),
  },

  bgCard: {
    width: '100%',
    height: responsiveHeight(20),
    borderRadius: moderateScale(25),
    overflow: 'hidden',
  },

  fullImage: {
    borderRadius: moderateScale(16),
  },

  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
  },

  topSmallImage: {
    position: 'absolute',
    top: moderateScale(12),
    left: moderateScale(14),
    width: responsiveWidth(25),
    height: responsiveHeight(5),
    resizeMode: 'contain',
  },

  topSmallImageThird: {
    position: 'absolute',
    top: moderateScale(12),
    left: moderateScale(14),
    width: responsiveWidth(22),
    height: responsiveHeight(4.5),
  },

  topSmallImageSecond: {
    position: 'absolute',
    top: moderateScale(16),
    left: moderateScale(14),
    width: responsiveWidth(40),
    height: responsiveHeight(5),
    resizeMode: 'contain',
  },

  cardContent: {
    position: 'absolute',
    bottom: moderateScale(16),
    left: moderateScale(16),
  },

  cardTitle: {
    color: 'white',
    fontSize: moderateScale(16),
    fontFamily: 'PlusJakartaSans-Bold',
    marginBottom: moderateScale(10),
  },

  smallBtn: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(10),
    alignSelf: 'flex-start',
  },

  smallBtnText: {
    color: 'white',
    fontSize: moderateScale(13.5),
    fontWeight: '700',
  },

  sendBtn: {
    backgroundColor: '#563073',
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(14),
    marginTop: moderateScale(5),
  },

  sendText: {
    textAlign: 'center',
    color: 'white',
    fontSize: moderateScale(15),
    fontWeight: '700',
  },

  helperText: {
    textAlign: 'center',
    marginTop: moderateScale(20),
    marginBottom: moderateScale(30),
    color: '#929292',
    fontSize: moderateScale(11),
    fontFamily: 'PlusJakartaSans-semiBold',
  },
});

