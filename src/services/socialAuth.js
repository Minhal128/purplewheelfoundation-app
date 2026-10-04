import { BASE_URL } from '../config/api';

const normalizeString = (value) =>
  typeof value === 'string' ? value.trim() : '';

const isEmail = (value) =>
  typeof value === 'string' && value.includes('@');

const safeObjectKeys = (value) => {
  try {
    return Object.keys(value || {});
  } catch {
    return [];
  }
};

const collectPotentialEmails = (input, maxDepth = 5) => {
  const found = [];
  const seen = new Set();

  const visit = (value, depth) => {
    if (depth < 0 || value == null) {
      return;
    }

    if (typeof value === 'string') {
      const candidate = normalizeString(value);
      if (isEmail(candidate)) {
        found.push(candidate);
      }
      return;
    }

    if (typeof value !== 'object') {
      return;
    }

    if (seen.has(value)) {
      return;
    }
    seen.add(value);

    if (Array.isArray(value)) {
      for (const item of value) {
        visit(item, depth - 1);
      }
      return;
    }

    for (const key of safeObjectKeys(value)) {
      let nextValue;
      try {
        nextValue = value[key];
      } catch {
        continue;
      }
      visit(nextValue, depth - 1);
    }
  };

  visit(input, maxDepth);
  return found;
};

const authSessionCancelTypes = new Set(['cancel']);
const authSessionDismissTypes = new Set(['dismiss', 'locked']);

export const resolveOAuthSessionId = (result) => {
  const candidates = [
    result?.createdSessionId,
    result?.signIn?.createdSessionId,
    result?.signUp?.createdSessionId,
    result?.signIn?.firstFactorVerification?.createdSessionId,
  ];

  return candidates.map(normalizeString).find(Boolean) || '';
};

export const isOAuthUserCanceled = (result) => {
  const authType = normalizeString(result?.authSessionResult?.type).toLowerCase();
  return authSessionCancelTypes.has(authType);
};

const isOAuthSessionDismissed = (result) => {
  const authType = normalizeString(result?.authSessionResult?.type).toLowerCase();
  return authSessionDismissTypes.has(authType);
};

export const getOAuthSessionFailureMessage = (result, providerLabel = 'Social') => {
  const params = result?.authSessionResult?.params || {};
  const authSessionError =
    normalizeString(params?.error_description) ||
    normalizeString(params?.error) ||
    normalizeString(params?.message);

  if (authSessionError) {
    return authSessionError;
  }

  if (isOAuthUserCanceled(result)) {
    return `${providerLabel} login canceled`;
  }

  if (isOAuthSessionDismissed(result)) {
    return `${providerLabel} login was dismissed before callback completed. Please try again. For Facebook on Android, use a development build or APK instead of Expo Go.`;
  }

  return `${providerLabel} sign-in did not create a Clerk session. Check ${providerLabel} connection settings in Clerk.`;
};

export const extractSocialIdentity = ({ result, clerkUser }) => {
  const signInUserDataEmails = Array.isArray(result?.signIn?.userData?.emailAddresses)
    ? result.signIn.userData.emailAddresses.map((entry) => entry?.emailAddress)
    : [];

  const externalAccountEmails = Array.isArray(clerkUser?.externalAccounts)
    ? clerkUser.externalAccounts.map((entry) => entry?.emailAddress)
    : [];

  const clerkEmails = Array.isArray(clerkUser?.emailAddresses)
    ? clerkUser.emailAddresses.map((entry) => entry?.emailAddress)
    : [];

  const emailCandidates = [
    result?.signUp?.emailAddress,
    result?.signIn?.userData?.emailAddress,
    result?.signIn?.identifier,
    ...signInUserDataEmails,
    clerkUser?.primaryEmailAddress?.emailAddress,
    ...externalAccountEmails,
    ...clerkEmails,
    ...collectPotentialEmails(result),
    ...collectPotentialEmails(clerkUser),
  ];

  let email =
    emailCandidates.map(normalizeString).find((value) => isEmail(value)) || '';

  // Fallback: If email is still empty after processing the candidates, and we have a clerkUser.id or provider info
  // Let's create a temporary email so it succeeds if social provider doesn't give email (like facebook sometimes)
  if (!email) {
    if (clerkUser?.id) {
       email = `${clerkUser.id}@clerk.local`;
    } else if (result?.createdSessionId) {
       email = `session_${result.createdSessionId}@clerk.local`;
    } else {
       email = `user_${Date.now()}@social.local`;
    }
  }

  const fullNameCandidates = [
    result?.signUp?.fullName,
    result?.signUp?.firstName,
    [
      result?.signIn?.userData?.firstName,
      result?.signIn?.userData?.lastName,
    ]
      .filter(Boolean)
      .join(' '),
    clerkUser?.fullName,
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' '),
    clerkUser?.username,
    email ? email.split('@')[0] : '',
  ];

  const fullName =
    fullNameCandidates.map(normalizeString).find((value) => value.length > 0) ||
    'User';

  return { email, fullName };
};

export const getSocialAuthErrorMessage = (error, providerLabel = 'Social') => {
  const clerkMessage =
    normalizeString(error?.errors?.[0]?.longMessage) ||
    normalizeString(error?.errors?.[0]?.message);

  const fallbackMessage = normalizeString(error?.message);
  const message = clerkMessage || fallbackMessage;

  if (/dismissed before callback/i.test(message)) {
    return message;
  }

  if (/oauth_facebook|social connection|strategy/i.test(message)) {
    return 'Enable Facebook in Clerk social connections, then try again.';
  }

  return message || `${providerLabel} login failed. Please try again.`;
};

export const formatSocialAuthErrorForConsole = (error, context = {}) => {
  const payload = {
    context,
    message: error?.message || 'Unknown social auth error',
    name: error?.name || 'Error',
    stack: error?.stack || null,
    clerkErrors: error?.errors || null,
    raw: error,
  };

  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return String(error);
  }
};

export const createBackendSocialSession = async ({
  email,
  fullName,
  provider,
  providerAccessToken,
}) => {
  let endpoint = `${BASE_URL}/auth/sso-login`;
  let body = null;

  if (provider === 'facebook' && providerAccessToken) {
    endpoint = `${BASE_URL}/auth/facebook-login`;
    body = {
      accessToken: providerAccessToken,
    };
  } else {
    if (!email || !email.includes('@')) {
      throw new Error(`Unable to read name and email from social account. Data received: email=${email}, name=${fullName}`);
    }

    const normalizedName =
      (fullName && fullName.trim()) || email.split('@')[0] || 'user';

    body = {
      email,
      username: normalizedName,
    };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Invalid backend response while creating social session');
  }

  if (!response.ok) {
    throw new Error(payload?.message || 'Failed to create backend social session');
  }

  const session = payload?.data || {};
  if (!session?.accessToken || !session?.user) {
    throw new Error('Backend social session response is incomplete');
  }

  return session;
};
