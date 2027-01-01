import nock from "nock";
import { createDataProvider } from "../create-data-provider";
import { authHeaderBeforeRequestHook } from "./auth-header.before-request.hook";
import { refreshTokenAfterResponseHook } from "./refresh-token.after-response.hook";

const API_URL = "https://example.com";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

const CURRENT_TOKEN = "current-token";
const CURRENT_REFRESH_TOKEN = "current-refresh-token";

const NEW_TOKEN = "new-token";
const NEW_REFRESH_TOKEN = "new-refresh-token";

const REFRESH_TOKEN_URL = `${API_URL}/refresh-token`;

const createTestDataProvider = () =>
  createDataProvider(
    API_URL,
    {},
    {
      // Without this, ky retries a failed retry from scratch and the test
      // can pass even when the hook sends the wrong Authorization header.
      retry: 0,
      hooks: {
        beforeRequest: [authHeaderBeforeRequestHook({ ACCESS_TOKEN_KEY })],
        afterResponse: [
          refreshTokenAfterResponseHook({
            ACCESS_TOKEN_KEY,
            REFRESH_TOKEN_KEY,
            REFRESH_TOKEN_URL,
          }),
        ],
      },
    },
  );

describe("auth", () => {
  beforeEach(() => {
    nock.cleanAll();
  });

  it("should add Authorization header", async () => {
    const { dataProvider } = createTestDataProvider();

    localStorage.setItem(ACCESS_TOKEN_KEY, CURRENT_TOKEN);
    localStorage.setItem(REFRESH_TOKEN_KEY, CURRENT_REFRESH_TOKEN);

    nock(API_URL)
      .matchHeader("Authorization", `Bearer ${CURRENT_TOKEN}`)
      .get("/posts")
      .reply(401, {});

    nock(API_URL)
      .matchHeader("Content-Type", /application\/json/)
      .post("/refresh-token", { refreshToken: CURRENT_REFRESH_TOKEN })
      .reply(200, { token: NEW_TOKEN, refreshToken: NEW_REFRESH_TOKEN });

    nock(API_URL)
      .matchHeader("Authorization", `Bearer ${NEW_TOKEN}`)
      .get("/posts")
      .reply(200, [{ id: 1 }]);

    const result = await dataProvider.getList({ resource: "posts" });

    expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toEqual(NEW_TOKEN);
    expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toEqual(NEW_REFRESH_TOKEN);

    expect(result.data).toEqual([{ id: 1 }]);
    expect(result.total).toEqual(-1);
  });

  it("should retry a request with a body after refreshing the token", async () => {
    const { dataProvider } = createTestDataProvider();

    localStorage.setItem(ACCESS_TOKEN_KEY, CURRENT_TOKEN);
    localStorage.setItem(REFRESH_TOKEN_KEY, CURRENT_REFRESH_TOKEN);

    nock(API_URL)
      .matchHeader("Authorization", `Bearer ${CURRENT_TOKEN}`)
      .post("/posts", { title: "foo" })
      .reply(401, {});

    nock(API_URL)
      .post("/refresh-token", { refreshToken: CURRENT_REFRESH_TOKEN })
      .reply(200, { token: NEW_TOKEN, refreshToken: NEW_REFRESH_TOKEN });

    nock(API_URL)
      .matchHeader("Authorization", `Bearer ${NEW_TOKEN}`)
      .post("/posts", { title: "foo" })
      .reply(200, { id: 1, title: "foo" });

    const result = await dataProvider.create({
      resource: "posts",
      variables: { title: "foo" },
    });

    expect(result.data).toEqual({ id: 1, title: "foo" });
  });

  it("should send one refresh request for concurrent 401 responses", async () => {
    const { dataProvider } = createTestDataProvider();

    localStorage.setItem(ACCESS_TOKEN_KEY, CURRENT_TOKEN);
    localStorage.setItem(REFRESH_TOKEN_KEY, CURRENT_REFRESH_TOKEN);

    nock(API_URL)
      .matchHeader("Authorization", `Bearer ${CURRENT_TOKEN}`)
      .get(/\/(posts|users|tags)$/)
      .times(3)
      .reply(401, {});

    const refreshScope = nock(API_URL)
      .post("/refresh-token", { refreshToken: CURRENT_REFRESH_TOKEN })
      .once()
      .delay(50)
      .reply(200, { token: NEW_TOKEN, refreshToken: NEW_REFRESH_TOKEN });

    nock(API_URL)
      .matchHeader("Authorization", `Bearer ${NEW_TOKEN}`)
      .get(/\/(posts|users|tags)$/)
      .times(3)
      .reply(200, [{ id: 1 }]);

    const results = await Promise.all([
      dataProvider.getList({ resource: "posts" }),
      dataProvider.getList({ resource: "users" }),
      dataProvider.getList({ resource: "tags" }),
    ]);

    expect(refreshScope.isDone()).toBe(true);
    expect(results.map((result) => result.data)).toEqual([
      [{ id: 1 }],
      [{ id: 1 }],
      [{ id: 1 }],
    ]);
    expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toEqual(NEW_TOKEN);
  });

  it("should return the original 401 response when the refresh fails", async () => {
    const { dataProvider } = createTestDataProvider();

    localStorage.setItem(ACCESS_TOKEN_KEY, CURRENT_TOKEN);
    localStorage.setItem(REFRESH_TOKEN_KEY, CURRENT_REFRESH_TOKEN);

    nock(API_URL)
      .matchHeader("Authorization", `Bearer ${CURRENT_TOKEN}`)
      .get("/posts")
      .reply(401, { message: "Unauthorized" });

    nock(API_URL).post("/refresh-token").reply(401, {});

    const result = await dataProvider.getList({ resource: "posts" });

    // getList does not check response.ok, so the original 401 body is returned.
    expect(result.data).toEqual({ message: "Unauthorized" });

    expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toEqual(CURRENT_TOKEN);
  });
});
