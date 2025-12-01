import axios from "axios";
import { toast } from "react-toastify";
import { authService } from "./authservice";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    // Get token
    const accessToken = authService.getCurrentToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // ❗ FIX: Only force JSON if NOT FormData
    if (!(config.data instanceof FormData)) {
      config.headers["Content-Type"] = "application/json";
    } else {
      delete config.headers["Content-Type"];  // Let browser set multipart/form-data boundary
    }

    // Check internet
    if (!navigator.onLine) {
      toast.error("No internet connection.");
      return Promise.reject(new Error("No internet connection"));
    }

    return config;
  },
  (error) => {
    toast.error("Request error. Please try again.");
    return Promise.reject(error);
  }
);

// 🔹 RESPONSE INTERCEPTOR
axiosInstance.interceptors.response.use(
  (response) => {
    // Handle success toasts for non-token-verification responses
    if (response.data.message !== "Token Verified Successfully") {
      if (
        response.config.url !== "/api/duplicateCheck" &&
        response.config.url !== "/api/authLogin"
      ) {
        handleSuccess(response);
      }
    }
    return response.data;
  },
  async (error) => {
    let message = "Something went wrong!";
    if (error.response) {
      const { status, data, config } = error.response;

      // Handle 401 Unauthorized (Token Refresh Logic)
      if (status === 401 && config.url !== "/api/authLogin") {
        try {
          const refreshToken = authService.getRefreshToken();
          if (!refreshToken) {
            authService.clearStoredData();
            message = "Session expired. Please log in again.";
            toast.error(message);
            return Promise.reject(new Error(message));
          }

          // Refresh token request
          const tokenResponse = await axios.post(
            `${import.meta.env.VITE_KEYCLOAK_URL}/realms/${
              import.meta.env.VITE_KEYCLOAK_REALM
            }/protocol/openid-connect/token`,
            new URLSearchParams({
              client_id: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
              grant_type: "refresh_token",
              refresh_token: refreshToken,
            }),
            {
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
            }
          );

          const { access_token, refresh_token } = tokenResponse.data;
          authService.storeTokenData(access_token, refresh_token);
          error.config.headers.Authorization = `Bearer ${access_token}`;
          return axios(error.config);
        } catch (refreshError) {
          console.error("Failed to refresh token:", refreshError);
          authService.clearStoredData();
          message = "Session expired. Please log in again.";
        }
      } else {
        // Handle other status codes
        switch (status) {
          case 400:
            message = data?.message || "Bad request.";
            break;
          case 403:
            message = "You don't have permission to access this resource.";
            break;
          case 404:
            message = "Requested resource not found.";
            break;
          case 500:
            message = "Server error. Please try again later.";
            break;
          default:
            message = data?.message || "Unexpected error occurred.";
        }
      }
    } else if (error.request) {
      message = "No response from server. Check your internet connection.";
    } else {
      message = error.message || "Error occurred.";
    }

    // Show error toast
    toast.error(message);
    return Promise.reject(error);
  }
);

// Helper functions
const ignoreMessage = ["User Added Successfully", "chat reset"];

function handleSuccess(response) {
  const { data } = response;
  if (!data.is_show) return;
  toast.success(data.message, {
    className: "custom-toast-width",
    autoClose: 4000,
  });
}

export default axiosInstance;
