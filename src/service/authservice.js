import axios from "axios";
import { AuthApi } from "./endpoint";
import { keycloak } from "../keycloak/keyCloakConfig";

const TOKEN_KEY = "userData";
const TOKEN_EXPIRY_KEY = "tokenExpiry";
const baseURL = import.meta.env.VITE_API_URL;
export function useAuthService() {
  const isTokenExpired = () => {
    const expiryTime = sessionStorage.getItem(TOKEN_EXPIRY_KEY);
    if (!expiryTime) return true;

    const currentTime = Date.now();
    const bufferTime = 5 * 60 * 1000;
    return currentTime >= parseInt(expiryTime) - bufferTime;
  };

  const setTokenExpiry = (token) => {
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const expiryTime = payload.exp * 1000;
      sessionStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());
    } catch (err) {
      console.error("Error parsing token expiry:", err);
      sessionStorage.setItem(
        TOKEN_EXPIRY_KEY,
        (Date.now() + 3600000).toString()
      );
    }
  };

  const clearStoredData = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_EXPIRY_KEY);
  };

  const getStoredTokenData = () => {
    try {
      const data = sessionStorage.getItem(TOKEN_KEY);
      if (!data) return null;

      const parsed = JSON.parse(data);
      if (!parsed?.token || !parsed?.refreshToken) return null;

      if (isTokenExpired()) {
        clearStoredData();
        return null;
      }
      return parsed;
    } catch (err) {
      console.error("Error parsing stored token:", err);
      clearStoredData();
      return null;
    }
  };

  const storeTokenData = (token, refreshToken, userData = null) => {
   
    const data = { token, refreshToken, ...(userData && { userData }) };
    sessionStorage.setItem(TOKEN_KEY, JSON.stringify(data));
    setTokenExpiry(token);
    return data;
  };

  // const fetchUserData = async (token) => {
  //   if (!token) throw new Error("No token available for user fetch");
  //   const baseURL = import.meta.env.VITE_API_URL;

  //   const response = await axios.post(
  //     `${baseURL}${AuthApi.login}`,
  //     {},
  //     {
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //         "Content-Type": "application/json",
  //       },
  //     }
  //   );

  //   const data = response?.data?.data;
  //   if (!data?.userData) throw new Error("Invalid user data");

  //   sessionStorage.setItem("initLogin", "true");
  //   return {
  //     userData: data.userData,
  //     apps: data.apps ?? [],
  //     settings: data.settings ?? [],
  //     langCode: data.langCode ?? null,
  //     app: data.app ?? null,
  //   };
  // };

  const initializeKeycloak = async () => {
    try {
      const authenticated = await keycloak.init({
        onLoad: "login-required",
        pkceMethod: "S256",
        checkLoginIframe: false,
      });
      return authenticated;
    } catch (err) {
      console.error("Keycloak init failed:", err);
      return false;
    }
  };

  const login = async () => {
    try {
      const stored = getStoredTokenData();
      if (stored?.token && stored?.userData) {
        return { success: true, tokenData: stored, usedCachedToken: true };
      }

      const authenticated = await initializeKeycloak();
      if (!authenticated)
        return { success: false, error: "Authentication failed" };

      if (!keycloak.token || !keycloak.refreshToken)
        return { success: false, error: "Missing tokens" };

      let userData = stored?.userData;
      if (!userData) {
        try {
          // userData = await fetchUserData(keycloak.token);
        } catch (err) {
          console.warn("Failed to fetch user data:", err);
        }
      }

      const tokenData = storeTokenData(
        keycloak.token,
        keycloak.refreshToken,
        userData
      );
       
      return { success: true, tokenData };
    } catch (err) {
      console.error("Login error:", err);
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      if (!keycloak.realm || !keycloak.clientId) {
        await initializeKeycloak();
      }

      sessionStorage.clear();
      document.cookie.split(";").forEach((cookie) => {
        const [name] = cookie.split("=");
        document.cookie = `${name}=;expires=${new Date(
          0
        ).toUTCString()};path=/`;
      });

      // const redirectUri = `${window.location.origin}/login`;
      await keycloak.logout();
    } catch (err) {
      console.error("Logout error:", err);
      const loginUrl = keycloak.createLoginUrl({
        redirectUri: window.location.origin,
        prompt: "login",
      });
      window.location.href = loginUrl;
    }
  };

  const getCurrentToken = () => getStoredTokenData()?.token || null;
  const getRefreshToken = () => getStoredTokenData()?.refreshToken || null;
  const getUserData = () => getStoredTokenData()?.userData || null;
  const isAuthenticated = () => {
    const tokenData = getStoredTokenData();
    return !!(tokenData?.token && !isTokenExpired());
  };

  return {
    login,
    logout,
    // fetchUserData,
    isAuthenticated,
    getCurrentToken,
    getRefreshToken,
    getUserData,
  };
}
export const authService = useAuthService();
