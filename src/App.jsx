import React, { useCallback } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import Toast from 'react-native-toast-message';
import * as WebBrowser from 'expo-web-browser';

// CRITICAL: Must be called at module level for OAuth redirects to work
// This catches the redirect when the app reopens after OAuth
WebBrowser.maybeCompleteAuthSession();

import WelcomeScreen from './Screen/WelcomeScreen';
import OnboardingFirstScreen from './Screen/OnboardingFirstScreen';
import OnboardingSecondScreen from './Screen/OnboardingSecondScreen';
import OnboardingThirdScreen from './Screen/OnboardingThirdScreen';
import SignInScreen from './Screen/SignInScreen';
import SignUpScreen from './Screen/SignUpScreen';
import ForgotPasswordScreen from './Screen/ForgotPasswordScreen';
import OTPVerificationScreen from './Screen/OTPVerificationScreen';
import NewPasswordScreen from './Screen/NewPasswordScreen';
import AccountVerificationScreen from './Screen/AccountVerificationScreen';
import AfterSplashScreen from './Screen/AfterSplashScreen';
import NotificationScreen from './Screen/MP/NotificationScreen';
import PostDetailScreen from './Screen/MP/PostDetailScreen';
import AccountSettingsScreen from './Screen/AccountSettingsScreen';
import AccountDetailScreen from './Screen/AccountDetailScreen';
import AccountDetailChangePasswordScreen from './Screen/AccountDetailChangePasswordScreen';
import WelcomeScreenMain from './Screen/Entertainment/WelcomeScreenMain';
import EntertainmentBottomTabs from './Screen/Entertainment/EntertainmentBottomTabs';
import MusicPreviewScreen from './Screen/Entertainment/MusicPreviewScreen';
import CharityWelcomeScreen from './Screen/Charity/CharityWelcomeScreen';
import CharityBottomTabs from './Screen/Charity/CharityBottomTabs';
import MPWelcomeScreen from './Screen/MP/MPWelcomeScreen';
import MPBottomTabsScreen from './Screen/MP/MPBottomTabsScreen';
import MusicCategoryScreen from './Components/Entertainment/MusicCategoryScreen';
import PodcastCategoryScreen from './Components/Entertainment/PodcastCategoryScreen';
import VideoCategoryScreen from './Components/Entertainment/VideoCategoryScreen';
import PodcastPreviewScreen from './Components/Entertainment/PodcastPreviewScreen';
import VideoPreviewScreen from './Components/Entertainment/VideoPreviewScreen';
import ArtistProfileScreen from './Components/Entertainment/ArtistProfileScreen';
import AlbumScreen from './Components/Entertainment/AlbumScreen';
import { PlayerProvider } from './context/PlayerContext';
import { ClerkProvider } from '@clerk/clerk-expo';
import * as SecureStore from 'expo-secure-store';
import * as Linking from 'expo-linking';

// NOTE: maybeCompleteAuthSession is called in the OAuth screens after the flow completes

// Log deep links for debugging
Linking.getInitialURL().then((url) => {
  if (url) {
    console.log('[DeepLink] Initial URL:', url);
  }
});

Linking.addEventListener('url', ({ url }) => {
  console.log('[DeepLink] Received URL:', url);
});

const tokenCache = {
  async getToken(key) {
    try {
      const item = await SecureStore.getItemAsync(key);
      if (item) {
        console.log(`${key} was used 🔐 \n`);
      } else {
        console.log('No values stored under key: ' + key);
      }
      return item;
    } catch (error) {
      console.error('SecureStore get item error: ', error);
      await SecureStore.deleteItemAsync(key);
      return null;
    }
  },
  async saveToken(key, value) {
    try {
      return SecureStore.setItemAsync(key, value);
    } catch (err) {
      return;
    }
  },
};

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded] = useFonts({
    'PlusJakartaSans-Regular': require('./assets/fonts/PlusJakartaSans-Regular.ttf'),
    'PlusJakartaSans-Bold': require('./assets/fonts/PlusJakartaSans-Bold.ttf'),
    'PlusJakartaSans-BoldItalic': require('./assets/fonts/PlusJakartaSans-BoldItalic.ttf'),
    'PlusJakartaSans-ExtraBold': require('./assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
    'PlusJakartaSans-ExtraBoldItalic': require('./assets/fonts/PlusJakartaSans-ExtraBoldItalic.ttf'),
    'PlusJakartaSans-ExtraLight': require('./assets/fonts/PlusJakartaSans-ExtraLight.ttf'),
    'PlusJakartaSans-ExtraLightItalic': require('./assets/fonts/PlusJakartaSans-ExtraLightItalic.ttf'),
    'PlusJakartaSans-Italic': require('./assets/fonts/PlusJakartaSans-Italic.ttf'),
    'PlusJakartaSans-Light': require('./assets/fonts/PlusJakartaSans-Light.ttf'),
    'PlusJakartaSans-LightItalic': require('./assets/fonts/PlusJakartaSans-LightItalic.ttf'),
    'PlusJakartaSans-Medium': require('./assets/fonts/PlusJakartaSans-Medium.ttf'),
    'PlusJakartaSans-MediumItalic': require('./assets/fonts/PlusJakartaSans-MediumItalic.ttf'),
    'PlusJakartaSans-SemiBold': require('./assets/fonts/PlusJakartaSans-SemiBold.ttf'),
    'PlusJakartaSans-SemiBoldItalic': require('./assets/fonts/PlusJakartaSans-SemiBoldItalic.ttf'),
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      // This tells the splash screen to hide immediately! If we need to fetch
      // additional data during the splash screen we can do it here and then call hideAsync
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <ClerkProvider publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
        <PlayerProvider>
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                headerShown: false,
              }}>
              <Stack.Screen name="WelcomeScreen" component={WelcomeScreen} />
              <Stack.Screen
                name="OnboardingFirst"
                component={OnboardingFirstScreen}
              />
              <Stack.Screen
                name="OnboardindSecond"
                component={OnboardingSecondScreen}
              />
              <Stack.Screen
                name="OnboardingThird"
                component={OnboardingThirdScreen}
              />
              <Stack.Screen name="Signin" component={SignInScreen} />
              <Stack.Screen name="Signup" component={SignUpScreen} />
              <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
              <Stack.Screen
                name="OTPVerification"
                component={OTPVerificationScreen}
              />
              <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
              <Stack.Screen
                name="AccountVerification"
                component={AccountVerificationScreen}
              />
              <Stack.Screen name="AfterSplash" component={AfterSplashScreen} />
              <Stack.Screen
                name="AccountSettings"
                component={AccountSettingsScreen}
              />
              <Stack.Screen name="AccountDetail" component={AccountDetailScreen} />
              <Stack.Screen
                name="AccountDetailChangePassword"
                component={AccountDetailChangePasswordScreen}
              />
              <Stack.Screen name="Notification" component={NotificationScreen} />
              <Stack.Screen name="PostDetail" component={PostDetailScreen} />
              <Stack.Screen
                name="EnterTainmentWelcome"
                component={WelcomeScreenMain}
              />
              <Stack.Screen
                name="EntertainmentBottomTabs"
                component={EntertainmentBottomTabs}
              />
              <Stack.Screen name="MusicPreview" component={MusicPreviewScreen} />
              <Stack.Screen name="CharityWelcome" component={CharityWelcomeScreen} />
              <Stack.Screen name="CharityBottomTabs" component={CharityBottomTabs} />
              <Stack.Screen name="MPWelcome" component={MPWelcomeScreen} />
              <Stack.Screen name="MPBottomTabs" component={MPBottomTabsScreen} />
              <Stack.Screen name="MusicCategory" component={MusicCategoryScreen} />
              <Stack.Screen name="PodcastCategory" component={PodcastCategoryScreen} />
              <Stack.Screen name="VideoCategory" component={VideoCategoryScreen} />
              <Stack.Screen name="PodcastPreview" component={PodcastPreviewScreen} />
              <Stack.Screen name="VideoPreview" component={VideoPreviewScreen} />
              <Stack.Screen name="ArtistProfile" component={ArtistProfileScreen} />
              <Stack.Screen name="Album" component={AlbumScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </PlayerProvider>
      </ClerkProvider>
      <Toast />
    </View>
  );
}

