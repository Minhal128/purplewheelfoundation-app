/**
 * MINIMAL Facebook OAuth Backend for PurpleWheel Mobile App
 * 
 * Copy this code to your backend server (e.g., routes/facebookMobileAuth.js)
 * 
 * ADD THIS REDIRECT URI TO FACEBOOK DEVELOPER CONSOLE:
 * https://plankton-app-btrq9.ondigitalocean.app/api/v1/auth/facebook/callback
 */

// ============ OPTION 1: Express.js (Node.js) ============

const express = require('express');
const router = express.Router();

const FACEBOOK_APP_ID = '1093007360552964';
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET; // ADD THIS TO YOUR .ENV!
const BACKEND_URL = 'https://plankton-app-btrq9.ondigitalocean.app/api/v1';

// Store mobile redirect URIs temporarily (use Redis in production)
const mobileRedirects = new Map();

// GET /auth/facebook/mobile - App calls this to start OAuth
router.get('/facebook/mobile', (req, res) => {
  const { redirect_uri } = req.query;
  const state = Math.random().toString(36).substring(7);

  // Store the app redirect URI with state
  mobileRedirects.set(state, redirect_uri || 'purplewheel://facebook-callback');

  // Redirect to Facebook OAuth
  const fbUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
    `client_id=${FACEBOOK_APP_ID}` +
    `&redirect_uri=${encodeURIComponent(BACKEND_URL + '/auth/facebook/callback')}` +
    `&state=${state}` +
    `&scope=email,public_profile`;

  res.redirect(fbUrl);
});

// GET /auth/facebook/callback - Facebook redirects here
router.get('/facebook/callback', async (req, res) => {
  const { code, state, error, error_description } = req.query;
  const mobileRedirect = mobileRedirects.get(state) || 'purplewheel://facebook-callback';
  mobileRedirects.delete(state);

  if (error) {
    return res.redirect(`${mobileRedirect}?error=${error}&error_description=${encodeURIComponent(error_description || '')}`);
  }

  try {
    // Exchange code for access token
    const tokenRes = await fetch(
      `https://graph.facebook.com/v18.0/oauth/access_token?` +
      `client_id=${FACEBOOK_APP_ID}` +
      `&client_secret=${FACEBOOK_APP_SECRET}` +
      `&redirect_uri=${encodeURIComponent(BACKEND_URL + '/auth/facebook/callback')}` +
      `&code=${code}`
    );
    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      throw new Error(tokenData.error.message);
    }

    // Get user info from Facebook
    const userRes = await fetch(
      `https://graph.facebook.com/v18.0/me?fields=id,name,email,picture&access_token=${tokenData.access_token}`
    );
    const fbUser = await userRes.json();

    // ===== YOUR LOGIC: Find or create user in your database =====
    // Example: const user = await User.findOrCreate({ facebookId: fbUser.id, email: fbUser.email, fullName: fbUser.name });
    // Example: const jwt = generateJWT(user);

    // For now, using your existing facebook-login endpoint logic:
    // You can call your existing internal function here

    // TEMPORARY: Create a simple response (replace with your actual user creation logic)
    const user = {
      id: fbUser.id,
      email: fbUser.email || `${fbUser.id}@facebook.com`,
      fullName: fbUser.name,
      profilePicture: fbUser.picture?.data?.url,
    };

    // Generate JWT (use your existing JWT logic)
    const jwt = require('jsonwebtoken');
    const accessToken = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '30d' });

    // Redirect back to app with session
    const successUrl = `${mobileRedirect}?accessToken=${encodeURIComponent(accessToken)}&user=${encodeURIComponent(JSON.stringify(user))}`;
    res.redirect(successUrl);

  } catch (err) {
    console.error('[Facebook OAuth Error]', err);
    res.redirect(`${mobileRedirect}?error=server_error&error_description=${encodeURIComponent(err.message)}`);
  }
});

module.exports = router;

// In your main app.js, add:
// const facebookMobileAuth = require('./routes/facebookMobileAuth');
// app.use('/api/v1/auth', facebookMobileAuth);


// ============ OPTION 2: If you just want to test quickly ============
// Add this single endpoint that wraps your existing /auth/facebook-login

/*
router.get('/facebook/mobile', (req, res) => {
  const { redirect_uri } = req.query;
  const state = Buffer.from(redirect_uri || 'purplewheel://facebook-callback').toString('base64');
  
  res.redirect(
    `https://www.facebook.com/v18.0/dialog/oauth?` +
    `client_id=1093007360552964` +
    `&redirect_uri=${encodeURIComponent('https://plankton-app-btrq9.ondigitalocean.app/api/v1/auth/facebook/callback')}` +
    `&state=${state}` +
    `&scope=email,public_profile`
  );
});

router.get('/facebook/callback', async (req, res) => {
  const { code, state, error } = req.query;
  const redirect = Buffer.from(state || '', 'base64').toString() || 'purplewheel://facebook-callback';
  
  if (error) return res.redirect(`${redirect}?error=${error}`);
  
  // Exchange code for token
  const tokenRes = await fetch(`https://graph.facebook.com/v18.0/oauth/access_token?client_id=1093007360552964&client_secret=${process.env.FACEBOOK_APP_SECRET}&redirect_uri=${encodeURIComponent('https://plankton-app-btrq9.ondigitalocean.app/api/v1/auth/facebook/callback')}&code=${code}`);
  const { access_token } = await tokenRes.json();
  
  // Call your existing facebook-login internally
  const session = await yourExistingFacebookLoginFunction(access_token);
  
  res.redirect(`${redirect}?accessToken=${session.accessToken}&user=${encodeURIComponent(JSON.stringify(session.user))}`);
});
*/

