import keycloak from "./keycloak";

export const authFetch = async (url, options = {}) => {
  const token = keycloak.token;

  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });
};