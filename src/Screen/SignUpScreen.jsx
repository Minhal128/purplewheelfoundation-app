import React, { useState, useMemo, useCallback } from 'react';
import { BASE_URL } from '../config/api';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  SafeAreaView,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import Constants from 'expo-constants';
import { useOAuth, useUser } from '@clerk/clerk-expo';
import {
  createBackendSocialSession,
  extractSocialIdentity,
  formatSocialAuthErrorForConsole,
  getOAuthSessionFailureMessage,
  getSocialAuthErrorMessage,
  isOAuthUserCanceled,
  resolveOAuthSessionId,
} from '../services/socialAuth';

export default function SignUpScreen({ navigation }) {
  const { startOAuthFlow: startGoogleFlow } = useOAuth({ strategy: 'oauth_google' });
  const { startOAuthFlow: startFacebookFlow } = useOAuth({ strategy: 'oauth_facebook' });
  const { user: clerkUser } = useUser();

  const isExpoGo =
    Constants.appOwnership === 'expo' ||
    Constants.executionEnvironment === 'storeClient';

  const oauthCallbackPath = 'oauth-native-callback';

  const clerkRedirectUrl = useMemo(() => {
    const url = Linking.createURL(oauthCallbackPath);
    console.log('[OAuth] Environment check:', {
      appOwnership: Constants.appOwnership,
      executionEnvironment: Constants.executionEnvironment,
      isExpoGo,
      generatedUrl: url
    });
    return url;
  }, [oauthCallbackPath]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    let newErrors = {};
    if (!fullName) newErrors.fullName = 'Full name is required';
    if (!email) newErrors.email = 'Email address is required';
    if (!password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async () => {
    if (!validate()) return;

    setLoading(true);
    console.log('📱 SignUp initiated');
    console.log(`🔗 Backend URL: ${BASE_URL}`);
    try {
      const payload = { fullName, password, email: email };

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request Timeout - Backend taking too long')), 90000)
      );

      const fetchPromise = fetch(`${BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const response = await Promise.race([fetchPromise, timeoutPromise]);
      const responseText = await response.text();
      const contentType = response.headers.get('content-type') || '';
      const isJsonResponse = contentType.toLowerCase().includes('application/json');

      let data = null;
      if (responseText && isJsonResponse) {
        try {
          data = JSON.parse(responseText);
        } catch (jsonError) {
          console.warn('⚠️ Invalid JSON signup response body');
        }
      }

      if (response.ok) {
        if (!data || typeof data !== 'object') {
          throw new Error('Server returned invalid success response');
        }
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Account created! Please verify.',
        });
        navigation.navigate('AccountVerification', { identifier: email });
      } else {
        let backendMessage = data?.message || data?.error || `Signup failed (${response.status})`;
        if (response.status === 504) {
          backendMessage = 'Server timeout while sending verification code. Please try again.';
        }
        Toast.show({ type: 'error', text1: 'Error', text2: backendMessage });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('❌ Signup error:', errorMessage);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage.includes('Request Timeout')
          ? 'Network timeout. Please check your connection.'
          : 'Network error: ' + errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const continueWithExistingClerkSession = useCallback(async ({ providerLabel, authProvider }) => {
    const { email, fullName } = extractSocialIdentity({ result: {}, clerkUser });
    if (!email) {
      throw new Error('Already signed in to Clerk, but no social email was found.');
    }
    const backendSession = await createBackendSocialSession({ email, fullName, provider: authProvider });
    await AsyncStorage.setItem('accessToken', backendSession.accessToken);
    await AsyncStorage.setItem('user', JSON.stringify({ ...backendSession.user, authProvider }));
    Toast.show({ type: 'success', text1: 'Welcome back!', text2: `Signed in as ${fullName}` });
    navigation.reset({ index: 0, routes: [{ name: 'AfterSplash' }] });
  }, [clerkUser, navigation]);

  const handleOAuthSignup = useCallback(async ({ providerLabel, authProvider, startFlow, startOptions }) => {
    setLoading(true);
    try {
      const safeRead = (reader, fallback = null) => {
        try { return reader() === undefined ? fallback : reader(); } catch { return fallback; }
      };

      const result = await startFlow(startOptions || {});
      const { setActive, signIn, signUp } = result;
      const createdSessionId = resolveOAuthSessionId(result);

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        await new Promise((resolve) => setTimeout(resolve, 500));
        const { email, fullName } = extractSocialIdentity({ result, clerkUser });
        const backendSession = await createBackendSocialSession({ email, fullName, provider: authProvider });
        await AsyncStorage.setItem('accessToken', backendSession.accessToken);
        await AsyncStorage.setItem('user', JSON.stringify({ ...backendSession.user, authProvider }));
        Toast.show({ type: 'success', text1: 'Welcome!', text2: `Signed up as ${fullName}` });
        navigation.reset({ index: 0, routes: [{ name: 'AfterSplash' }] });
      } else {
        if (isOAuthUserCanceled(result)) {
          Toast.show({ type: 'info', text1: 'Signup canceled' });
          return;
        }
        throw new Error(getOAuthSessionFailureMessage(result, providerLabel));
      }
    } catch (err) {
      const clerkErrorCode = err?.errors?.[0]?.code || '';
      const clerkErrorMessage = String(err?.message || '');
      const hasExistingSessionError = clerkErrorCode === 'session_exists' || /already signed in/i.test(clerkErrorMessage);
      if (hasExistingSessionError) {
        try {
          await continueWithExistingClerkSession({ providerLabel, authProvider });
          return;
        } catch (recoveryError) {
          console.error(`[${providerLabel}] Existing session recovery failed:`, recoveryError);
          Toast.show({ type: 'error', text1: `${providerLabel} Signup Failed`, text2: getSocialAuthErrorMessage(recoveryError, providerLabel) });
          return;
        }
      }
      console.error(`[${providerLabel}] OAuth signup error:`, err);
      Toast.show({ type: 'error', text1: `${providerLabel} Signup Failed`, text2: getSocialAuthErrorMessage(err, providerLabel) });
    } finally {
      setLoading(false);
    }
  }, [clerkUser, continueWithExistingClerkSession, navigation]);

  const handleGoogleLogin = useCallback(() =>
    handleOAuthSignup({ providerLabel: 'Google', authProvider: 'google', startFlow: startGoogleFlow, startOptions: { redirectUrl: clerkRedirectUrl } }),
    [clerkRedirectUrl, handleOAuthSignup, startGoogleFlow]);

  const handleFacebookLogin = useCallback(() =>
    handleOAuthSignup({ providerLabel: 'Facebook', authProvider: 'facebook', startFlow: startFacebookFlow, startOptions: { redirectUrl: clerkRedirectUrl } }),
    [clerkRedirectUrl, handleOAuthSignup, startFacebookFlow]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'padding'} keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          <ImageBackground source={require('../assets/cover.png')} style={styles.bg} resizeMode="cover">
            <View style={styles.centerImageContainer}>
              <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()}>
                <MaterialCommunityIcons name="arrow-left" size={20} color="#000" />
              </TouchableOpacity>
              <Image source={require('../assets/center.png')} style={styles.centerImage} resizeMode="contain" />
            </View>

            <View style={styles.card}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subTitle}>Fill in your details to get started with Purple Wheels</Text>

              <Text style={styles.label}>Full Name</Text>
              <View style={styles.inputContainer}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Full Name" value={fullName} onChangeText={setFullName} placeholderTextColor="#B0B0B0" />
              </View>
              {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}

              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputContainer}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Email Address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#B0B0B0" />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

              <Text style={styles.label}>Password</Text>
              <View style={styles.inputContainer}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Password" secureTextEntry={!passwordVisible} value={password} onChangeText={setPassword} placeholderTextColor="#B0B0B0" />
                <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
                  <MaterialCommunityIcons name={passwordVisible ? 'eye-off' : 'eye'} size={moderateScale(20)} color="#B0B0B0" />
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

              <TouchableOpacity style={[styles.signUpBtn, loading && { opacity: 0.7 }]} onPress={handleSignUp} disabled={loading}>
                <Text style={styles.signUpText}>{loading ? 'Creating Account...' : 'Sign Up'}</Text>
              </TouchableOpacity>

              <View style={styles.socialContainer}>
                <View style={styles.line} />
                <Text style={styles.orText}>Or sign up with</Text>
                <View style={styles.line} />
              </View>

              <View style={styles.socialIcons}>
                <TouchableOpacity style={[styles.socialBtn, loading && { opacity: 0.6 }]} onPress={handleGoogleLogin} disabled={loading}>
                  <Image source={require('../assets/google.png')} style={styles.socialIcon} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.socialBtn, loading && { opacity: 0.6 }]} onPress={handleFacebookLogin} disabled={loading}>
                  <Image source={require('../assets/fb.png')} style={styles.socialIcon} />
                </TouchableOpacity>
              </View>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Signin')}>
                  <Text style={styles.linkText}>Log In</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.termsText}>
                By signing up, you agree to our{' '}
                <Text style={styles.linkText} onPress={() => Linking.openURL('https://example.com/terms')}>Terms of Service</Text> and{' '}
                <Text style={styles.linkText} onPress={() => Linking.openURL('https://example.com/privacy')}>Privacy Policy</Text>
              </Text>
            </View>
          </ImageBackground>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, minHeight: responsiveHeight(100) },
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
    elevation: 3,
  },
  centerImage: { width: responsiveWidth(35), height: responsiveHeight(3) },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: moderateScale(30),
    borderTopRightRadius: moderateScale(30),
    marginTop: responsiveHeight(25),
    paddingHorizontal: responsiveWidth(6),
    paddingTop: moderateScale(30),
    paddingBottom: moderateScale(40),
    flex: 1,
  },
  title: { fontSize: moderateScale(24), fontFamily: 'PlusJakartaSans-Bold', color: '#000', textAlign: 'center' },
  subTitle: { fontSize: moderateScale(14), fontFamily: 'PlusJakartaSans-Regular', color: '#666', textAlign: 'center', marginTop: moderateScale(8), marginBottom: moderateScale(20) },
  label: { fontSize: moderateScale(14), fontFamily: 'PlusJakartaSans-SemiBold', color: '#000', marginTop: moderateScale(15), marginBottom: moderateScale(5) },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#E0E0E0', paddingVertical: moderateScale(5) },
  input: { flex: 1, fontSize: moderateScale(16), fontFamily: 'PlusJakartaSans-Medium', color: '#000', paddingVertical: moderateScale(5) },
  errorText: { color: 'red', fontSize: moderateScale(12), marginTop: moderateScale(5), fontFamily: 'PlusJakartaSans-Regular' },
  signUpBtn: { backgroundColor: '#000', borderRadius: moderateScale(12), height: moderateScale(55), justifyContent: 'center', alignItems: 'center', marginTop: moderateScale(30) },
  signUpText: { color: '#fff', fontSize: moderateScale(16), fontFamily: 'PlusJakartaSans-Bold' },
  socialContainer: { flexDirection: 'row', alignItems: 'center', marginTop: moderateScale(30) },
  line: { flex: 1, height: 1, backgroundColor: '#E0E0E0' },
  orText: { marginHorizontal: moderateScale(10), fontSize: moderateScale(14), fontFamily: 'PlusJakartaSans-Medium', color: '#666' },
  socialIcons: { flexDirection: 'row', justifyContent: 'center', marginTop: moderateScale(20) },
  socialBtn: { width: moderateScale(55), height: moderateScale(55), borderRadius: moderateScale(27.5), borderWidth: 1, borderColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center', marginHorizontal: moderateScale(10) },
  socialIcon: { width: moderateScale(24), height: moderateScale(24) },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: moderateScale(20) },
  footerText: { fontSize: moderateScale(14), color: '#666', fontFamily: 'PlusJakartaSans-Regular' },
  linkText: { fontSize: moderateScale(14), color: '#000', fontFamily: 'PlusJakartaSans-Bold' },
  termsText: { textAlign: 'center', fontSize: moderateScale(12), color: '#999', marginTop: moderateScale(30), fontFamily: 'PlusJakartaSans-Regular', lineHeight: moderateScale(18) },
});