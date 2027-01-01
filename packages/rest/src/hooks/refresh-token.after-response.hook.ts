import ky, { type Hooks } from "ky";

type RefreshTokenAfterResponseHookOptions = {
  ACCESS_TOKEN_KEY: string;
  REFRESH_TOKEN_KEY: string;
  REFRESH_TOKEN_URL: string;
};

/**
 * Middleware to handle token refresh on 401 responses.
 *
 * @param {string} refineOptions.ACCESS_TOKEN_KEY - The key used to retrieve the access token from localStorage.
 * @param {string} refineOptions.REFRESH_TOKEN_KEY - The key used to retrieve the refresh token from localStorage.
 * @param {string} refineOptions.REFRESH_TOKEN_URL - The URL to send the refresh token request to.
 * @returns Ky afterResponse hook function.
 * @example
 * ```ts
 * import { refreshTokenAfterResponseHook } from "@refinedev/rest";
 *
 * const dataProvider = createDataProvider("https://api.example.com", {}, {
 *   hooks: {
 *     afterResponse: [refreshTokenAfterResponseHook({
 *       ACCESS_TOKEN_KEY: "accessToken",
 *       REFRESH_TOKEN_KEY: "refreshToken",
 *       REFRESH_TOKEN_URL: "https://api.example.com/refresh-token",
 *     })],
 *   },
 * });
 * ```
 */
export const refreshTokenAfterResponseHook = (
  refineOptions: RefreshTokenAfterResponseHookOptions,
): NonNullable<Hooks["afterResponse"]>[number] => {
  // Requests that get a 401 at the same time share one refresh request.
  // Backends that rotate refresh tokens accept each refresh token only once.
  let refreshPromise: Promise<string> | null = null;

  const refreshAccessToken = () => {
    if (!refreshPromise) {
      refreshPromise = (async () => {
        const currentRefreshToken = localStorage.getItem(
          refineOptions.REFRESH_TOKEN_KEY,
        );

        const data = await ky<{ token: string; refreshToken: string }>(
          refineOptions.REFRESH_TOKEN_URL,
          {
            method: "post",
            json: { refreshToken: currentRefreshToken },
          },
        ).json();

        localStorage.setItem(refineOptions.ACCESS_TOKEN_KEY, data.token);
        localStorage.setItem(
          refineOptions.REFRESH_TOKEN_KEY,
          data.refreshToken,
        );

        return data.token;
      })().finally(() => {
        refreshPromise = null;
      });
    }

    return refreshPromise;
  };

  return async (request, _options, response) => {
    if (response.status === 401) {
      try {
        const accessToken = await refreshAccessToken();

        request.headers.set("Authorization", `Bearer ${accessToken}`);

        return ky(request);
      } catch (e) {
        return response;
      }
    }

    return response;
  };
};
