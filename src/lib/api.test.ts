import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// The API module imports `toast` from sonner purely for user-facing feedback.
// Stub it so tests can run headless and assert on the calls when relevant.
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), {
    error: vi.fn(),
    warning: vi.fn(),
    success: vi.fn(),
  }),
}));

import { generateKhutba, isOnline, API_BASE_URL } from "./api";
import { toast } from "sonner";

/** Force navigator.onLine to a known value for the duration of a test. */
function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, "onLine", {
    configurable: true,
    get: () => value,
  });
}

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function errorResponse(status: number, statusText: string, text = ""): Response {
  return {
    ok: false,
    status,
    statusText,
    json: async () => ({}),
    text: async () => text,
  } as unknown as Response;
}

describe("isOnline", () => {
  afterEach(() => setOnline(true));

  it("returns true when navigator reports the device is online", () => {
    setOnline(true);
    expect(isOnline()).toBe(true);
  });

  it("returns false when navigator reports the device is offline", () => {
    setOnline(false);
    expect(isOnline()).toBe(false);
  });
});

describe("generateKhutba", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setOnline(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setOnline(true);
  });

  it("posts the purpose to the generate-khutab endpoint", async () => {
    const fetchMock = vi
      .spyOn(global, "fetch")
      .mockResolvedValue(
        jsonResponse({
          audio_url: "/audio/sample.wav",
          text: "some text",
          title: "A Title",
        })
      );

    await generateKhutba("patience");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/generate-khutab`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(init?.body as string)).toEqual({ purpose: "patience" });
  });

  it("builds a full audio URL from a relative audio_url", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      jsonResponse({
        audio_url: "audio/no-leading-slash.wav",
        text: "t",
        title: "Rel",
      })
    );

    const sermon = await generateKhutba("gratitude");

    expect(sermon.fullAudioUrl).toBe(
      `${API_BASE_URL}/audio/no-leading-slash.wav`
    );
    // The original purpose is stashed on the returned sermon for retries.
    expect(sermon.purpose).toBe("gratitude");
    expect(sermon.title).toBe("Rel");
  });

  it("preserves an absolute audio_url as the full audio URL", async () => {
    const absolute = "https://cdn.example.com/audio/full.wav";
    vi.spyOn(global, "fetch").mockResolvedValue(
      jsonResponse({ audio_url: absolute, text: "t", title: "Abs" })
    );

    const sermon = await generateKhutba("mercy");
    expect(sermon.fullAudioUrl).toBe(absolute);
  });

  it("returns a fallback sample sermon (errorType network) when offline", async () => {
    setOnline(false);
    const fetchMock = vi.spyOn(global, "fetch");

    const sermon = await generateKhutba("hope");

    // Offline is detected before any network call is attempted.
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sermon.errorType).toBe("network");
    expect(sermon.purpose).toBe("hope");
    // Fallback title is customized with the capitalized purpose.
    expect(sermon.title).toContain("Hope");
    expect(sermon.fullAudioUrl).toBeTruthy();
    expect(toast.error).toHaveBeenCalled();
  });

  it("returns a fallback sermon with errorType auth on a 401 response", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      errorResponse(401, "Unauthorized", "Unauthenticated request")
    );

    const sermon = await generateKhutba("unity");

    expect(sermon.errorType).toBe("auth");
    expect(sermon.purpose).toBe("unity");
    expect(sermon.title).toContain("Unity");
  });
});
