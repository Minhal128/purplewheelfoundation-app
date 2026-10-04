# Facebook OAuth Setup Guide for PurpleWheel

This app uses **backend-based Facebook OAuth** which requires an HTTPS redirect URI.

## Architecture

```
Mobile App                    Your Backend                      Facebook
    |                              |                               |
    |---(1) Open OAuth URL-------->|                               |
    |                              |---(2) Redirect to Facebook--->|
    |                              |                               |
    |                              |<--(3) Callback with code------|
    |                              |                               |
    |                              |---(4) Exchange code for token->|
    |                              |<--(5) User info (email, name)--|
    |                              |                               |
    |<--(6) Redirect to app--------|                               |
    |      with session token      |                               |
```

## Step 1: Add Redirect URI to Facebook Developer Console

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Select your app (App ID: `1093007360552964`)
3. Go to **Facebook Login** → **Settings**
4. Add this **Valid OAuth Redirect URI**:

```
https://plankton-app-btrq9.ondigitalocean.app/api/v1/auth/facebook/callback
```

## Step 2: Add Backend Endpoints

Add the code from `BACKEND_FACEBOOK_OAUTH.js` to your backend server.

**Required endpoints:**
- `GET /auth/facebook/mobile` - Initiates OAuth flow
- `GET /auth/facebook/callback` - Receives Facebook callback

**Required environment variables on backend:**
```
FACEBOOK_APP_ID=1093007360552964
FACEBOOK_APP_SECRET=your_app_secret_here
JWT_SECRET=your_jwt_secret
BACKEND_URL=https://plankton-app-btrq9.ondigitalocean.app/api/v1
```

## Step 3: Test the Flow

1. Rebuild your app: `npx expo run:android` or create new EAS build
2. Tap "Sign in with Facebook"
3. Browser opens to your backend → redirects to Facebook
4. User authenticates
5. Facebook redirects to your backend with code
6. Backend exchanges code for token, gets user info
7. Backend redirects to `purplewheel://facebook-callback?accessToken=...&user=...`
8. App receives session and logs user in

## Troubleshooting

### "Can't Load URL" or "URL Blocked"
- Verify the redirect URI in Facebook Console matches exactly:
  `https://plankton-app-btrq9.ondigitalocean.app/api/v1/auth/facebook/callback`

### "App Not Set Up"
- Enable Facebook Login product in your app
- Add yourself as test user if in Development Mode

### Login Opens But Returns Error
- Check backend logs for errors
- Verify FACEBOOK_APP_SECRET is correct
- Ensure backend endpoints are deployed

## Configuration Summary

| Setting | Value |
|---------|-------|
| Facebook App ID | `1093007360552964` |
| Facebook Redirect URI | `https://plankton-app-btrq9.ondigitalocean.app/api/v1/auth/facebook/callback` |
| App Deep Link | `purplewheel://facebook-callback` |
| Backend OAuth Start | `GET /auth/facebook/mobile?redirect_uri=...` |
| Backend OAuth Callback | `GET /auth/facebook/callback` |

## Files

- `src/Screen/SignInScreen.jsx` - Facebook login implementation
- `src/Screen/SignUpScreen.jsx` - Facebook signup implementation  
- `BACKEND_FACEBOOK_OAUTH.js` - Backend code to add to your server
