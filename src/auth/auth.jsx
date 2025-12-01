import { useEffect, useState, useRef } from "react";
import { useAuthService } from "../service/authservice";
import { PageLoader } from "../components/ui/PageLoader";
import { keycloak } from "../keycloak/keyCloakConfig";

export function AuthProvider({ children }) {
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const didInit = useRef(false);

  const { login } = useAuthService();

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    const init = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const postLogout = params.get("postLogout") === "1";
        const skipAutoAuth = sessionStorage.getItem("skipAutoAuth") === "true";

        // 🔹 If redirected after logout
        if (postLogout || skipAutoAuth) {
          sessionStorage.clear();

          const loginUrl = keycloak.createLoginUrl({
            redirectUri: window.location.origin,
            prompt: "login",
          });

          window.location.href = loginUrl;
          return;
        }

        // 🔹 Call Keycloak login API
        const authResult = await login();

        if (authResult.success) {
          // SAVE USER DATA IN SESSIONSTORAGE
          if (authResult.tokenData?.userData) {
            sessionStorage.setItem(
              "userData",
              JSON.stringify(authResult.tokenData.userData)
            );
          }

          // SAVE TOKENS (optional)

          if (authResult.tokenData?.token) {
            sessionStorage.setItem("access_token", authResult.tokenData.token);
          }
          if (authResult.tokenData?.refreshToken) {
            sessionStorage.setItem(
              "refresh_token",
              authResult.tokenData.refreshToken
            );
          }

          setIsReady(true);
        } else {
          setHasError(true);
        }
      } catch (err) {
        console.error("Auth init error:", err);
        setHasError(true);
      }
    };

    init();
  }, []);

  if (hasError)
    return (
      <div className='flex items-center justify-center h-screen text-red-500 font-semibold'>
        Keycloak is unavailable. Please try again later.
      </div>
    );

  if (!isReady) return <PageLoader />;

  return <>{children}</>;
}
