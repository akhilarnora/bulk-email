import Keycloak from "keycloak-js";

const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL,
  realm: import.meta.env.VITE_KEYCLOAK_REALM,
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
};

const keycloak = new Keycloak(keycloakConfig);
console.log("keycloak",keycloak)

const KEYCLOAK_BASE_URL = `${keycloakConfig.url.replace(/\/$/, "")}/realms/${
  keycloakConfig.realm
}`;

export { keycloak, keycloakConfig, KEYCLOAK_BASE_URL };
