import AsyncStorage from '@react-native-async-storage/async-storage';

const MOBILE_UUID_STORAGE_KEY = 'mobileDeviceUUID';

const generateFallbackUuid = () => {
  const timePart = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `dev-${timePart}-${randomPart}`;
};

export const getOrCreateMobileUuid = async () => {
  try {
    const existing = await AsyncStorage.getItem(MOBILE_UUID_STORAGE_KEY);
    if (existing) {
      return existing;
    }

    const created = generateFallbackUuid();
    await AsyncStorage.setItem(MOBILE_UUID_STORAGE_KEY, created);
    return created;
  } catch (error) {
    console.warn('[DeviceIdentity] Could not persist mobile UUID:', error?.message || error);
    return generateFallbackUuid();
  }
};
