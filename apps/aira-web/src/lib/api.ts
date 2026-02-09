import { initApiClient, getApiClient, TOKEN_KEY, authStore } from '@repo/core';
import type { TokenStorage, User } from '@repo/core';

const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://demo.mode'; // DEMO MODE: Fallback URL

// DEMO MODE: Flag to check if we are running in demo mode
const isDemoMode = !process.env.NEXT_PUBLIC_API_BASE_URL;

if (isDemoMode) {
  console.log('[Auth] Running in DEMO MODE - API calls will be mocked');
} else if (!baseURL) {
  throw new Error(
    'NEXT_PUBLIC_API_BASE_URL environment variable is required. ' +
      'Please set it in your .env.local or .env file.',
  );
}

const timeout = 60000;

// Cookie name the backend sets (may differ from TOKEN_KEY used internally)
const BACKEND_COOKIE_NAME = 'access-token';

// Create web-specific token storage that can read from cookies
export const webTokenStorage: TokenStorage = {
  get(): Promise<string | null> {
    if (typeof document === 'undefined') return Promise.resolve(null);
    const cookies = document.cookie.split(';');

    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      // Check both backend cookie name and internal TOKEN_KEY
      if (name === BACKEND_COOKIE_NAME || name === TOKEN_KEY) {
        return Promise.resolve(value || null);
      }
    }
    return Promise.resolve(null);
  },
  set(token: string): Promise<void> {
    if (typeof document !== 'undefined') {
      document.cookie = `${TOKEN_KEY}=${token}; path=/; max-age=31536000; SameSite=Strict`;
    }
    return Promise.resolve();
  },
  clear(): Promise<void> {
    if (typeof document !== 'undefined') {
      document.cookie = `${TOKEN_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    }
    return Promise.resolve();
  },
};

// Google OAuth URL for web
export const GOOGLE_AUTH_URL =
  process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL ||
  '';

const apiClient = initApiClient({
  baseURL,
  isNative: false,
  tokenStorage: webTokenStorage,
  onUnauthorized: async () => {
    console.log('[Auth] Unauthorized - clearing auth state');
    await webTokenStorage.clear();
    authStore.setState({ isAuthenticated: false, isLoading: false });
    // Don't redirect here - let AuthGuard handle the redirect
    // This allows verifyAuthState() to complete gracefully
  },
  timeout,
});

// DEMO MODE: Monkey-patch get method to mock API calls
if (isDemoMode) {
  const originalGet = apiClient.get.bind(apiClient);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  apiClient.get = async <T>(url: string, schema?: any): Promise<T> => {
    console.log(`[Auth] DEMO MODE: Intercepting GET ${url}`);
    
    if (url === '/v1/users/me') {
       console.log('[Auth] DEMO MODE: Returning mocked user for /v1/users/me');
       return {
          i: 'demo-user',
          e: 'demo@aira.ai',
          n: 'Demo User',
          avatar_url: 'https://ui-avatars.com/api/?name=Demo+User',
          is_active: true // Ensure user is active for AuthGuard
       } as unknown as T;
    }
    
    // For other requests, you might want to mock them too or let them fail/log
    // Attempting to call original might fail if no backend, but we leave it for now
    try {
      return await originalGet(url, schema);
    } catch (error) {
      console.warn(`[Auth] DEMO MODE: API call to ${url} failed (expected in demo mode)`, error);
      // Return empty object or null as fallback if needed, or rethrow
      // For now, allow it to fail so we know what else needs mocking
      throw error;
    }
  };
}

// Check if user has valid token on startup
export async function hydrateAuthState(): Promise<boolean> {
  // DEMO AUTH MODE: Skip loading state and return true immediately
  if (isDemoMode) {
    console.log('[Auth] DEMO AUTH MODE: Skipping hydration, assuming authenticated');
    authStore.setState({ isAuthenticated: true, isLoading: false });
    return true;
  }

  const token = await webTokenStorage.get();
  console.log('[Auth] Hydrating auth state, token found:', !!token);
  console.log(
    '[Auth] All cookies:',
    typeof document !== 'undefined' ? document.cookie : 'SSR',
  );

  if (token) {
    authStore.setState({ isAuthenticated: true, isLoading: false });
    return true;
  }

  // If no token in JS-accessible cookies, the cookie might be HttpOnly
  // In that case, we'll assume authenticated and let the API call verify
  // The useUser hook will fail if not actually authenticated
  authStore.setState({ isAuthenticated: false, isLoading: false });
  return false;
}

// Verify auth by making an API call and return user data
// Browser sends HttpOnly cookie automatically with withCredentials: true
export async function verifyAuthState(): Promise<User | null> {
  // DEMO MODE: Return mocked user
  if (isDemoMode) {
    console.log('[Auth] DEMO AUTH MODE: Returning mocked user');
    const mockUser = {
      i: 'demo-user',
      e: 'demo@aira.ai',
      n: 'Demo User',
      avatar_url: 'https://ui-avatars.com/api/?name=Demo+User'
    } as unknown as User;
    
    authStore.setState({ isAuthenticated: true, isLoading: false });
    return mockUser;
  }

  console.log('[Auth] Verifying auth state via API...');
  try {
    const client = getApiClient();
    const user = await client.get<User>('/v1/users/me');
    console.log('[Auth] Verification successful, user:', user?.e || user?.i);
    authStore.setState({ isAuthenticated: true, isLoading: false });
    return user;
  } catch (error) {
    console.log('[Auth] Verification failed:', error);
    authStore.setState({ isAuthenticated: false, isLoading: false });
    return null;
  }
}

export { apiClient, getApiClient };
