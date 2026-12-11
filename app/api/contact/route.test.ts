import { afterEach, describe, expect, it, vi } from "vitest";
import { saveContactMessage } from "@/lib/contact-store";
import { isSupabaseConfigured } from "@/lib/supabase-server";
import { POST } from "./route";

vi.mock("@/lib/contact-store", () => ({
  saveContactMessage: vi.fn().mockResolvedValue({
    id: "message-test-id",
  }),
}));

vi.mock("@/lib/site-content-store", () => ({
  readSiteContent: vi.fn().mockResolvedValue({
    site: { contact: { email: "narmadasaving1@gmail.com" } },
  }),
}));

vi.mock("@/lib/supabase-server", () => ({
  isSupabaseConfigured: vi.fn().mockReturnValue(true),
}));

const validPayload = {
  name: "Member Example",
  email: "member@example.com",
  phone: "+977 9800000000",
  subject: "Membership question",
  message: "Please contact me about membership.",
  consent: true,
};

function makeRequest(
  payload: unknown,
  ip: string,
) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(payload),
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.mocked(saveContactMessage).mockClear();
});

describe("POST /api/contact", () => {
  it("rejects invalid submissions without calling the email provider", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      makeRequest({ ...validPayload, consent: false }, "192.0.2.40"),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stores valid messages without requiring email notification configuration", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("VENDOR_NOTIFY_FROM", "");
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest(validPayload, "192.0.2.41"));

    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ ok: true, id: "message-test-id" });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(saveContactMessage).toHaveBeenCalledWith({
      name: validPayload.name,
      email: validPayload.email,
      phone: validPayload.phone,
      subject: validPayload.subject,
      message: validPayload.message,
    });
  });

  it("reports missing durable inbox configuration without claiming the message was saved", async () => {
    vi.mocked(isSupabaseConfigured).mockReturnValue(false);
    vi.mocked(saveContactMessage).mockRejectedValueOnce(
      new Error("Supabase is required for durable contact message storage"),
    );
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = await POST(makeRequest(validPayload, "192.0.2.44"));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      ok: false,
      code: "storageNotConfigured",
    });
  });

  it("reports a storage outage separately when Supabase is configured", async () => {
    vi.mocked(isSupabaseConfigured).mockReturnValue(true);
    vi.mocked(saveContactMessage).mockRejectedValueOnce(
      new Error("Supabase contact save failed"),
    );
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = await POST(makeRequest(validPayload, "192.0.2.45"));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      ok: false,
      code: "storageUnavailable",
    });
  });

  it("sends valid messages to the cooperative contact address", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-api-key");
    vi.stubEnv("VENDOR_NOTIFY_FROM", "Narmada Saving & Credit <website@example.com>");
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('{"id":"test"}', { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest(validPayload, "192.0.2.42"));
    const call = fetchMock.mock.calls[0];
    const options = call?.[1];
    const body = JSON.parse(String(options?.body)) as Record<string, unknown>;

    expect(response.status).toBe(202);
    expect(String(call?.[0])).toBe("https://api.resend.com/emails");
    expect(body).toMatchObject({
      to: ["narmadasaving1@gmail.com"],
      reply_to: validPayload.email,
      subject: "Website contact form message",
    });
    expect(body.text).toContain(validPayload.message);
  });

  it("keeps a stored message successful when optional email notification fails", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-api-key");
    vi.stubEnv("VENDOR_NOTIFY_FROM", "Narmada Saving & Credit <website@example.com>");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response("provider error", { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest(validPayload, "192.0.2.43"));

    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ ok: true, id: "message-test-id" });
  });
});
