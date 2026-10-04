import React, { useState, useMemo, useEffect, useCallback } from 'react';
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import Constants from 'expo-constants';
import { useOAuth, useUser } from '@clerk/clerk-expo';
import { BASE_URL } from '../config/api';
import {
  createBackendSocialSession,
  extractSocialIdentity,
  formatSocialAuthErrorForConsole,
  getOAuthSessionFailureMessage,
  getSocialAuthErrorMessage,
  isOAuthUserCanceled,
  resolveOAuthSessionId,
} from '../services/socialAuth';

export const useWarmUpBrowser = () => {
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return undefined;
    }

    void WebBrowser.warmUpAsync().catch(() => undefined);
    return () => {
      void WebBrowser.coolDownAsync().catch(() => undefined);
    };
  }, []);
};

export default function SignInScreen({ navigation }) {
  useWarmUpBrowser();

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

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!email) newErrors.email = 'Email address is required';
    if (!password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignIn = async () => {
    if (!validate()) return;

    setLoading(true);
    console.log('📱 SignIn initiated');
    console.log(`🔗 Backend URL: ${BASE_URL}`);
    try {
      console.log('📧 Email:', email);

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request Timeout - Backend taking too long')), 90000)
      );

      console.log('⏱️ Starting fetch request...');
      const fetchPromise = fetch(`${BASE_URL}/auth/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier: email,
          password,
        }),
      });

      console.log('⏳ Waiting for response...');
      const response = await Promise.race([fetchPromise, timeoutPromise]);
      console.log('✅ Response received:', response.status);

      let data;
      try {
        data = await response.json();
        console.log('📨 Response data:', data);
      } catch (jsonError) {
        console.error('❌ JSON parse error:', jsonError);
        throw new Error('Server returned invalid response');
      }

      if (response.ok) {
        await AsyncStorage.setItem('accessToken', data.data.accessToken);
        await AsyncStorage.setItem('user', JSON.stringify(data.data.user));

        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Welcome back!',
        });

        navigation.reset({
          index: 0,
          routes: [{ name: 'AfterSplash' }],
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: data.message || 'Login failed',
        });
      }
    } catch (error) {
      console.error('❌ SignIn error:', error.message);
      console.error('Error details:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message === 'Request Timeout'
          ? 'Network timeout. Please check your connection and backend status.'
          : 'Network error: ' + error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const continueWithExistingClerkSession = useCallback(async ({ providerLabel, authProvider }) => {
    const { email, fullName } = extractSocialIdentity({
      result: {},
      clerkUser,
    });

    if (!email) {
      throw new Error('Already signed in to Clerk, but no social email was found to continue.');
    }

    const backendSession = await createBackendSocialSession({
      email,
      fullName,
      provider: authProvider,
    });

    await AsyncStorage.setItem('accessToken', backendSession.accessToken);
    await AsyncStorage.setItem('user', JSON.stringify({
      ...backendSession.user,
      authProvider,
    }));

    console.log(`[${providerLabel}] Reused existing Clerk session for backend login.`);
    Toast.show({ type: 'success', text1: 'Welcome back!', text2: `Signed in as ${fullName}` });
    navigation.reset({ index: 0, routes: [{ name: 'AfterSplash' }] });
  }, [clerkUser, navigation]);

  const handleOAuthLogin = useCallback(async ({ providerLabel, authProvider, startFlow, startOptions }) => {
    setLoading(true);
    try {
      const safeRead = (reader, fallback = null) => {
        try {
          const value = reader();
          return value === undefined ? fallback : value;
        } catch {
          return fallback;
        }
      };

      console.log(`[${providerLabel}] ===== OAuth Flow Starting =====`);
      console.log(`[${providerLabel}] startOAuthFlow options:`, startOptions || {});

      const result = await startFlow(startOptions || {});

      console.log(`[${providerLabel}] ===== OAuth Flow Returned =====`);
      console.log(`[${providerLabel}] OAuth summary:`, {
        authSessionType: safeRead(() => result?.authSessionResult?.type, 'unknown'),
        createdSessionId: safeRead(() => result?.createdSessionId, ''),
        signInStatus: safeRead(() => result?.signIn?.status, null),
        signUpStatus: safeRead(() => result?.signUp?.status, null),
      });

      const firstFactorError = safeRead(() => result?.signIn?.firstFactorVerification?.error, null);
      if (firstFactorError) {
        console.error(`[${providerLabel}] Verification error:`, firstFactorError);
      }
      const externalAccountError = safeRead(() => result?.signUp?.verifications?.externalAccount?.error, null);
      if (externalAccountError) {
        console.error(`[${providerLabel}] External account error:`, externalAccountError);
      }

      const { setActive, signIn, signUp } = result;
      const createdSessionId = resolveOAuthSessionId(result);

      if (createdSessionId && setActive) {
        console.log(`[${providerLabel}] Activating session:`, createdSessionId);
        await setActive({ session: createdSessionId });

        await new Promise((resolve) => setTimeout(resolve, 500));

        const { email, fullName } = extractSocialIdentity({
          result,
          clerkUser,
        });

        console.log(`[${providerLabel}] User info - email:`, email, 'fullName:', fullName);

        const backendSession = await createBackendSocialSession({
          email,
          fullName,
          provider: authProvider,
        });

        await AsyncStorage.setItem('accessToken', backendSession.accessToken);
        await AsyncStorage.setItem('user', JSON.stringify({
          ...backendSession.user,
          authProvider,
        }));

        Toast.show({ type: 'success', text1: 'Welcome!', text2: `Signed in as ${fullName}` });
        navigation.reset({ index: 0, routes: [{ name: 'AfterSplash' }] });
      } else {
        if (signIn?.status === 'complete' || signUp?.status === 'complete') {
          console.log(`[${providerLabel}] OAuth complete but no session - trying to get session from signIn/signUp`);
          const sessionId = signIn?.createdSessionId || signUp?.createdSessionId;
          if (sessionId && setActive) {
            await setActive({ session: sessionId });
            await new Promise((resolve) => setTimeout(resolve, 500));
            const { email, fullName } = extractSocialIdentity({
              result,
              clerkUser,
            });
            const backendSession = await createBackendSocialSession({
              email,
              fullName,
              provider: authProvider,
            });
            await AsyncStorage.setItem('accessToken', backendSession.accessToken);
            await AsyncStorage.setItem('user', JSON.stringify({ ...backendSession.user, authProvider }));
            Toast.show({ type: 'success', text1: 'Welcome!', text2: `Signed in as ${fullName}` });
            navigation.reset({ index: 0, routes: [{ name: 'AfterSplash' }] });
            return;
          }
        }

        if (isOAuthUserCanceled(result)) {
          Toast.show({ type: 'info', text1: 'Login canceled' });
          return;
        }

        throw new Error(getOAuthSessionFailureMessage(result, providerLabel));
      }
    } catch (err) {
      const clerkErrorCode = err?.errors?.[0]?.code || '';
      const clerkErrorMessage = String(err?.message || '');
      const hasExistingSessionError =
        clerkErrorCode === 'session_exists' || /already signed in/i.test(clerkErrorMessage);

      if (hasExistingSessionError) {
        try {
          await continueWithExistingClerkSession({ providerLabel, authProvider });
          return;
        } catch (recoveryError) {
          console.error(`[${providerLabel}] Existing session recovery failed:`, recoveryError);
          console.error(formatSocialAuthErrorForConsole(recoveryError, {
            screen: 'SignInScreen',
            provider: providerLabel.toLowerCase(),
            phase: 'existing-session-recovery',
          }));
          Toast.show({
            type: 'error',
            text1: `${providerLabel} Login Failed`,
            text2: getSocialAuthErrorMessage(recoveryError, providerLabel),
          });
          return;
        }
      }

      console.error(`[${providerLabel}] OAuth error:`, err);
      console.error(formatSocialAuthErrorForConsole(err, {
        screen: 'SignInScreen',
        provider: providerLabel.toLowerCase(),
      }));

      Toast.show({
        type: 'error',
        text1: `${providerLabel} Login Failed`,
        text2: getSocialAuthErrorMessage(err, providerLabel),
      });
    } finally {
      setLoading(false);
    }
  }, [clerkUser, continueWithExistingClerkSession, navigation]);

  const handleGoogleLogin = useCallback(() =>
    handleOAuthLogin({
      providerLabel: 'Google',
      authProvider: 'google',
      startFlow: startGoogleFlow,
      startOptions: { redirectUrl: clerkRedirectUrl },
    }), [clerkRedirectUrl, handleOAuthLogin, startGoogleFlow]);

  const handleFacebookLogin = useCallback(() =>
    handleOAuthLogin({
      providerLabel: 'Facebook',
      authProvider: 'facebook',
      startFlow: startFacebookFlow,
      startOptions: { redirectUrl: clerkRedirectUrl },
    }), [clerkRedirectUrl, handleOAuthLogin, startFacebookFlow]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
        style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}>
          <ImageBackground
            source={require('../assets/cover.png')}
            style={styles.bg}
            resizeMode="cover">
            <View style={styles.centerImageContainer}>
              <TouchableOpacity
                style={styles.backIcon}
                onPress={() => navigation.goBack()}>
                <MaterialCommunityIcons name="arrow-left" size={20} color="#000" />
              </TouchableOpacity>

              <Image
                source={require('../assets/center.png')}
                style={styles.centerImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.title}>Get Started now</Text>
              <Text style={styles.subTitle}>
                Create an account or log in to explore about our app
              </Text>

              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#B0B0B0"
                  color="#000"
                />
              </View>
              {errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}

              <Text style={styles.label}>Password</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Password"
                  secureTextEntry={!passwordVisible}
                  value={password}
                  onChangeText={setPassword}
                  placeholderTextColor="#B0B0B0"
                  color="#000"
                />
                <TouchableOpacity
                  onPress={() => setPasswordVisible(!passwordVisible)}>
                  <MaterialCommunityIcons
                    name={passwordVisible ? 'eye-off' : 'eye'}
                    size={moderateScale(20)}
                    color="#B0B0B0"
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.row}>
                <TouchableOpacity
                  style={styles.checkBoxContainer}
                  onPress={() => setRememberMe(!rememberMe)}>
                  <MaterialCommunityIcons
                    name={
                      rememberMe ? 'checkbox-marked' : 'checkbox-blank-outline'
                    }
                    size={moderateScale(20)}
                    color={rememberMe ? '#000' : '#B0B0B0'}
                  />
                  <Text style={styles.rememberText}>Remember me</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => navigation.navigate('ForgotPassword')}>
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.loginBtn, loading && { opacity: 0.7 }]}
                onPress={handleSignIn}
                disabled={loading}>
                <Text style={styles.loginText}>
                  {loading ? 'Logging in...' : 'Log In'}
                </Text>
              </TouchableOpacity>

              <View style={styles.socialContainer}>
                <View style={styles.line} />
                <Text style={styles.orText}>Or log in with</Text>
                <View style={styles.line} />
              </View>

              <View style={styles.socialIcons}>
                <TouchableOpacity
                  style={[styles.socialBtn, loading && { opacity: 0.6 }]}
                  onPress={handleGoogleLogin}
                  disabled={loading}>
                  <Image
                    source={require('../assets/google.png')}
                    style={styles.socialIcon}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.socialBtn, loading && { opacity: 0.6 }]}
                  onPress={handleFacebookLogin}
                  disabled={loading}>
                  <Image
                    source={require('../assets/fb.png')}
                    style={styles.socialIcon}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                  <Text style={styles.linkText}>Register now</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ImageBackground>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    minHeight: responsiveHeight(100),
  },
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
  centerImage: {
    width: responsiveWidth(35),
    height: responsiveHeight(3),
  },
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
  title: {
    fontSize: moderateScale(24),
    fontFamily: 'PlusJakartaSans-Bold',
    color: '#000',
    textAlign: 'center',
  },
  subTitle: {
    fontSize: moderateScale(14),
    fontFamily: 'PlusJakartaSans-Regular',
    color: '#666',
    textAlign: 'center',
    marginTop: moderateScale(8),
    marginBottom: moderateScale(20),
  },
  label: {
    fontSize: moderateScale(14),
    fontFamily: 'PlusJakartaSans-SemiBold',
    color: '#000',
    marginTop: moderateScale(15),
    marginBottom: moderateScale(5),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: moderateScale(5),
  },
  input: {
    fontSize: moderateScale(16),
    fontFamily: 'PlusJakartaSans-Medium',
    paddingVertical: moderateScale(5),
  },
  errorText: {
    color: 'red',
    fontSize: moderateScale(12),
    marginTop: moderateScale(5),
    fontFamily: 'PlusJakartaSans-Regular',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(15),
  },
  checkBoxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rememberText: {
    fontSize: moderateScale(14),
    fontFamily: 'PlusJakartaSans-Medium',
    color: '#666',
    marginLeft: moderateScale(8),
  },
  forgotText: {
    fontSize: moderateScale(14),
    fontFamily: 'PlusJakartaSans-Bold',
    color: '#000',
  },
  loginBtn: {
    backgroundColor: '#000',
    borderRadius: moderateScale(12),
    height: moderateScale(55),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(30),
  },
  loginText: {
    color: '#fff',
    fontSize: moderateScale(16),
    fontFamily: 'PlusJakartaSans-Bold',
  },
  socialContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(30),
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  orText: {
    marginHorizontal: moderateScale(10),
    fontSize: moderateScale(14),
    fontFamily: 'PlusJakartaSans-Medium',
    color: '#666',
  },
  socialIcons: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: moderateScale(20),
  },
  socialBtn: {
    width: moderateScale(55),
    height: moderateScale(55),
    borderRadius: moderateScale(27.5),
    borderWidth: 1,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: moderateScale(10),
  },
  socialIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: moderateScale(30),
  },
  footerText: {
    fontSize: moderateScale(14),
    color: '#666',
    fontFamily: 'PlusJakartaSans-Regular',
  },
  linkText: {
    fontSize: moderateScale(14),
    color: '#000',
    fontFamily: 'PlusJakartaSans-Bold',
  },
});