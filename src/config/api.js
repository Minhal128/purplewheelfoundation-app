// Local backend for APK OTP debugging.
// Keep the /api/v1 suffix so existing endpoints continue to work.
export const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://plankton-app-btrq9.ondigitalocean.app/api/v1';

console.log('🌐 API Backend:', BASE_URL);