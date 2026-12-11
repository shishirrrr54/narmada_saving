"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  ImagePlus,
  Inbox,
  LogOut,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import type { SiteContent } from "@/lib/site-content";
import type { ContactMessage } from "@/lib/contact-store";

type ContentGroup = {
  id: string;
  title: string;
  keys: (keyof SiteContent)[];
};

const groups: ContentGroup[] = [
  { id: "organization", title: "Organization & contact", keys: ["site"] },
  { id: "services", title: "Savings, loans & rates", keys: ["schemes", "rates"] },
  { id: "photos", title: "Photos & manager", keys: ["heroSlides", "gallery", "chairman", "csrPrograms"] },
  { id: "updates", title: "News, notices & events", keys: ["news", "events", "notices", "calendar", "annualCalendar"] },
  { id: "people", title: "People & committees", keys: ["board", "accountCommittee", "otherCommittees", "management", "serviceCenterHeads"] },
  {
    id: "other",
    title: "Other website content",
    keys: [
      "serviceCenters",
      "careers",
      "faqs",
      "reports",
      "bulletins",
      "forexCurrencies",
      "forexFallback",
      "importantLinks",
      "linkGroups",
      "downloadCategories",
      "downloadsNote",
    ],
  },
];

type JsonObject = Record<string, unknown>;
type PathPart = string | number;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function updateAtPath(value: unknown, path: PathPart[], nextValue: unknown): unknown {
  if (path.length === 0) return nextValue;
  const [part, ...remaining] = path;
  if (Array.isArray(value) && typeof part === "number") {
    return value.map((item, index) =>
      index === part ? updateAtPath(item, remaining, nextValue) : item,
    );
  }
  if (isObject(value) && typeof part === "string") {
    return {
      ...value,
      [part]: updateAtPath(value[part], remaining, nextValue),
    };
  }
  return value;
}

function labelFor(key: string) {
  const labels: Record<string, string> = {
    serviceCenterHeads: "Office / Branch Heads",
    serviceCenters: "Office / Branch Locations",
  };
  if (labels[key]) return labels[key];
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function makeBlank(value: unknown, key = ""): unknown {
  if (Array.isArray(value)) return [];
  if (isObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        makeBlank(childValue, childKey),
      ]),
    );
  }
  if (typeof value === "boolean") return false;
  if (typeof value === "number") return 0;
  if (value === null) return null;
  if (key === "category" || key === "type") return value;
  if (key === "span") return "normal";
  return "";
}

function makeArrayItem(key: string, value: unknown[], path: PathPart[]) {
  const localized = { en: "", ne: "" };
  if (key === "schemes") {
    return {
      slug: "",
      icon: "wallet",
      title: localized,
      summary: localized,
      intro: localized,
      image: "",
      imageAlt: localized,
      features: [],
      eligibility: [],
      documents: [],
      accent: "brand",
    };
  }
  if (key === "heroSlides") {
    return {
      id: "",
      image: "",
      alt: localized,
      eyebrow: localized,
      title: localized,
      text: localized,
      cta: localized,
      href: "/contact",
    };
  }
  if (key === "gallery") {
    return { id: "", src: "", alt: localized, category: "office", span: "normal" };
  }
  if (value.length > 0) return makeBlank(value[0]);
  if (["board", "accountCommittee", "management", "serviceCenterHeads", "members"].includes(key)) {
    return { name: localized, position: localized, image: "" };
  }
  if (key === "otherCommittees") {
    return { id: "", key: "loan", members: [] };
  }
  if (key === "csrPrograms") {
    return { id: "", icon: "graduation", title: localized, text: localized, image: "" };
  }
  if (key === "rows") {
    return { product: localized, rate: "", minimum: "", notes: localized };
  }
  if (key === "events" && path.includes("calendar")) {
    return { date: "", type: "event", title: localized, description: localized };
  }
  if (key === "items" && path.includes("downloadCategories")) {
    return {
      id: "",
      title: localized,
      date: "",
      year: "",
      fileType: "PDF",
      size: "",
      file: "",
      preview: false,
    };
  }
  if (key === "items" && path.includes("annualCalendar")) return localized;
  if (key === "annualCalendar") {
    return { month: localized, items: [] };
  }
  if (key === "links") {
    return { name: "", nameNe: "", description: localized, url: "" };
  }
  if (key === "news") {
    return {
      id: "",
      slug: "",
      title: localized,
      excerpt: localized,
      date: "",
      category: "community",
      image: "",
      imageAlt: localized,
    };
  }
  if (key === "events") {
    return {
      id: "",
      title: localized,
      date: "",
      time: localized,
      venue: localized,
      description: localized,
    };
  }
  if (key === "notices") {
    return {
      id: "",
      slug: "",
      title: localized,
      excerpt: localized,
      date: "",
      category: "general",
      pinned: false,
      important: false,
      attachments: [],
      body: { en: [], ne: [] },
    };
  }
  if (key === "reports") {
    return { id: "", title: localized, type: "annualReport", year: "", size: "", file: "" };
  }
  if (key === "bulletins") {
    return { id: "", title: localized, season: localized, date: "", file: "" };
  }
  if (key === "careers") {
    return {
      id: "",
      title: localized,
      location: localized,
      type: localized,
      deadline: "",
      summary: localized,
      responsibilities: [],
      requirements: [],
    };
  }
  if (key === "faqs") return { q: localized, a: localized };
  if (key === "counters") {
    return { id: "", value: 0, suffix: "", prefix: "", decimals: 0, key: "" };
  }
  return "";
}

function EditableValue({
  value,
  label,
  path,
  onChange,
  onUpload,
}: {
  value: unknown;
  label: string;
  path: PathPart[];
  onChange: (path: PathPart[], nextValue: unknown) => void;
  onUpload: (path: PathPart[], file: File) => Promise<void>;
}) {
  const [open, setOpen] = useState(true);

  if (Array.isArray(value)) {
    return (
      <fieldset className="rounded-xl border border-line p-3 sm:p-4">
        <legend className="px-1 text-sm font-semibold text-heading">{label}</legend>
        <div className="space-y-3">
          {value.map((item, index) => (
            <div
              key={`${path.join(".")}-${index}`}
              className="rounded-lg border border-line/80 bg-surface p-3"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-left text-xs font-semibold text-body"
                  onClick={() => setOpen((current) => !current)}
                  aria-expanded={open}
                >
                  {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                  {label} {index + 1}
                </button>
                <button
                  type="button"
                  className="text-xs font-medium text-danger hover:underline"
                  onClick={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}
                >
                  Remove
                </button>
              </div>
              {open ? (
                <EditableValue
                  value={item}
                  label={`${label} ${index + 1}`}
                  path={[...path, index]}
                  onChange={onChange}
                  onUpload={onUpload}
                />
              ) : null}
            </div>
          ))}
          <button
            type="button"
            className="btn-secondary text-sm"
            onClick={() =>
              onChange(path, [
                ...value,
                makeArrayItem(
                  path[path.length - 1]?.toString() ?? label,
                  value,
                  path.map(String),
                ),
              ])
            }
          >
            Add {label.replace(/s$/, "")}
          </button>
        </div>
      </fieldset>
    );
  }

  if (isObject(value)) {
    return (
      <fieldset className="space-y-3 rounded-xl border border-line p-3 sm:p-4">
        <legend className="px-1 text-sm font-semibold text-heading">{label}</legend>
        {Object.entries(value).map(([key, childValue]) => (
          <EditableValue
            key={[...path, key].join(".")}
            value={childValue}
            label={labelFor(key)}
            path={[...path, key]}
            onChange={onChange}
            onUpload={onUpload}
          />
        ))}
      </fieldset>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm text-body">
        <input
          type="checkbox"
          checked={value}
          onChange={(event) => onChange(path, event.target.checked)}
          className="size-4 rounded border-line text-brand focus:ring-brand"
        />
        {label}
      </label>
    );
  }

  const text = value === null || value === undefined ? "" : String(value);
  const imageField = /^(image|src|photo|logo)$/i.test(path[path.length - 1]?.toString() ?? "");
  const multiline = text.length > 100 || /message|description|excerpt|note|address|quote|body|fallback/i.test(label);

  return (
    <div>
      <label className="field-label" htmlFor={`content-${path.join("-")}`}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={`content-${path.join("-")}`}
          className="field min-h-24 resize-y"
          value={text}
          onChange={(event) => onChange(path, event.target.value)}
        />
      ) : (
        <input
          id={`content-${path.join("-")}`}
          className="field"
          type={typeof value === "number" ? "number" : "text"}
          value={text}
          onChange={(event) =>
            onChange(
              path,
              typeof value === "number" ? Number(event.target.value) : event.target.value,
            )
          }
        />
      )}
      {imageField ? (
        <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-body hover:border-brand/50">
          <Upload className="size-3.5" aria-hidden />
          Upload image
          <input
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void onUpload(path, file);
              event.currentTarget.value = "";
            }}
          />
        </label>
      ) : null}
    </div>
  );
}

export function AdminDashboard() {
  const { content, setContent } = useSiteContent();
  const router = useRouter();
  const [draft, setDraft] = useState<SiteContent>(content);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [tab, setTab] = useState<"messages" | string>("messages");
  const [messagesError, setMessagesError] = useState("");
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const selectedGroup = useMemo(
    () => groups.find((group) => group.id === tab),
    [tab],
  );

  const loadMessages = useCallback(async () => {
    setMessagesLoading(true);
    setMessagesError("");
    try {
      const response = await fetch("/api/admin/contact", { cache: "no-store" });
      const result = await response.json().catch(() => null) as
        | { code?: string; messages?: ContactMessage[] }
        | null;
      if (!response.ok) {
        if (result?.code === "storageNotConfigured") {
          setMessagesError(
            "The contact inbox needs setup before it can store or show enquiries. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel, then run supabase/schema.sql in your Supabase project's SQL Editor.",
          );
        } else if (response.status === 401) {
          setMessagesError("Your admin session expired. Sign in again to view enquiries.");
        } else {
          setMessagesError("Could not load enquiries. Please try again.");
        }
        return;
      }
      setMessages(Array.isArray(result?.messages) ? result.messages : []);
    } catch {
      setMessagesError("Could not reach the contact inbox. Check your connection and retry.");
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/site-content", { cache: "no-store" })
      .then(async (contentResponse) => {
        if (!contentResponse.ok) {
          throw new Error("Unable to load website content. Please sign in again.");
        }
        const contentResult = await contentResponse.json();
        if (!active) return;
        if (contentResult.content) {
          setDraft(contentResult.content as SiteContent);
          setContent(contentResult.content as SiteContent);
        }
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Unable to load website content.");
      });
    void loadMessages();

    return () => {
      active = false;
    };
  }, [loadMessages, setContent]);

  function update(path: PathPart[], value: unknown) {
    setDraft((current) => updateAtPath(current, path, value) as SiteContent);
    setNotice("");
    setError("");
  }

  async function uploadImage(path: PathPart[], file: File) {
    setBusy(true);
    setError("");
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok || typeof result.url !== "string") {
        throw new Error(result.code === "invalidFileType"
          ? "Choose a valid JPEG, PNG or WebP image."
          : "Image upload failed. Please try again.");
      }
      update(path, result.url);
      setNotice("Image uploaded. Save changes to publish it on the website.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadNewGalleryPhoto(file: File) {
    setBusy(true);
    setError("");
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/admin/media", { method: "POST", body: formData });
      const result = await response.json();
      if (!response.ok || typeof result.url !== "string") {
        throw new Error(result.code === "invalidFileType"
          ? "Choose a valid JPEG, PNG or WebP image."
          : "Image upload failed. Please try again.");
      }
      const item = {
        id: `gallery-${Date.now()}`,
        src: result.url,
        alt: {
          en: "Narmada Saving & Credit Co-operative office photograph",
          ne: "नर्मदा बचत तथा ऋण सहकारी संस्था लि. को कार्यालयको तस्बिर",
        },
        category: "office",
        span: "normal",
      };
      setDraft((current) => ({ ...current, gallery: [...(current.gallery as SiteContent["gallery"]), item] } as SiteContent));
      setNotice("Photo uploaded. Save changes to publish it on the website.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function saveContent() {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const response = await fetch("/api/admin/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const result = await response.json();
      if (!response.ok || !result.content) {
        throw new Error(result.code === "tooLarge"
          ? "Content exceeds the maximum size."
          : "Could not save website content.");
      }
      setDraft(result.content as SiteContent);
      setContent(result.content as SiteContent);
      window.dispatchEvent(
        new CustomEvent("site-content-updated", { detail: result.content }),
      );
      setNotice("Changes saved. The public website has been updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save website content.");
    } finally {
      setBusy(false);
    }
  }

  async function markAsRead(id: string) {
    setError("");
    try {
      const response = await fetch("/api/admin/contact", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error("Could not update this message.");
      setMessages((current) =>
        current.map((message) =>
          message.id === id ? { ...message, readAt: result.readAt } : message,
        ),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this message.");
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error("Sign out failed.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign out failed.");
      setBusy(false);
    }
  }

  return (
    <section className="section">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Website administration</h1>
            <p className="mt-1.5 text-sm text-body">
              Manage contact messages, cooperative details, services, rates and website photos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className="btn-secondary">
              <ArrowLeft className="size-4" aria-hidden />
              View website
            </Link>
            <Link href="/admin/vendors" className="btn-secondary">
              <ExternalLink className="size-4" aria-hidden />
              Vendor submissions
            </Link>
            <button type="button" onClick={signOut} className="btn-solid" disabled={busy}>
              <LogOut className="size-4" aria-hidden />
              Sign out
            </button>
          </div>
        </div>

        {error ? <p className="mt-5 rounded-xl bg-danger/10 p-3 text-sm text-danger" role="alert">{error}</p> : null}
        {notice ? <p className="mt-5 rounded-xl bg-grow-tint p-3 text-sm text-grow-ink" role="status">{notice}</p> : null}

        <div className="mt-7 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav className="card h-fit p-3" aria-label="Administration sections">
            <button
              type="button"
              onClick={() => setTab("messages")}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${tab === "messages" ? "bg-brand-tint text-brand-ink" : "text-body hover:bg-alt"}`}
            >
              <span className="inline-flex items-center gap-2"><Inbox className="size-4" /> Contact inbox</span>
              <span className="rounded-full bg-surface px-2 py-0.5 text-xs">
                {messages.filter((message) => !message.readAt).length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab("gallery-manager")}
              className={`mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${tab === "gallery-manager" ? "bg-brand-tint text-brand-ink" : "text-body hover:bg-alt"}`}
            >
              <ImagePlus className="size-4" /> Gallery photos
            </button>
            {groups.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setTab(group.id)}
                className={`mt-1 w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${tab === group.id ? "bg-brand-tint text-brand-ink" : "text-body hover:bg-alt"}`}
              >
                {group.title}
              </button>
            ))}
          </nav>

          <div className="card min-w-0 p-4 sm:p-6">
            {tab === "messages" ? (
              <section>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">Contact messages</h2>
                    <p className="mt-1 text-sm text-muted">Messages submitted from the public contact form.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted">{messages.length} total</span>
                    <button
                      type="button"
                      onClick={() => void loadMessages()}
                      className="btn-secondary text-xs"
                      disabled={messagesLoading}
                    >
                      {messagesLoading ? "Loading…" : "Refresh"}
                    </button>
                  </div>
                </div>
                {messagesError ? (
                  <div className="mt-5 rounded-xl border border-gold/30 bg-gold/10 p-4 text-sm leading-6 text-heading" role="alert">
                    {messagesError}
                  </div>
                ) : messagesLoading ? (
                  <p className="mt-5 rounded-xl border border-dashed border-line px-5 py-10 text-center text-sm text-muted">
                    Loading contact enquiries…
                  </p>
                ) : messages.length === 0 ? (
                  <div className="mt-5 rounded-xl border border-dashed border-line px-5 py-10 text-center text-sm text-muted">
                    No contact messages yet.
                  </div>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {messages.map((message) => (
                      <li key={message.id} className={`rounded-xl border p-4 ${message.readAt ? "border-line" : "border-brand/30 bg-brand-tint/30"}`}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-heading">{message.subject || "General enquiry"}</h3>
                            <p className="mt-1 text-xs text-muted">
                              {message.name} · <a className="text-brand-ink hover:underline" href={`mailto:${message.email}`}>{message.email}</a>
                              {message.phone ? ` · ${message.phone}` : ""}
                            </p>
                            <p className="mt-1 text-xs text-muted">{new Date(message.submittedAt).toLocaleString()}</p>
                          </div>
                          {!message.readAt ? (
                            <button type="button" className="btn-secondary text-xs" onClick={() => void markAsRead(message.id)}>
                              <Check className="size-3.5" aria-hidden /> Mark read
                            </button>
                          ) : <span className="text-xs font-medium text-grow-ink">Read</span>}
                        </div>
                        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-body">{message.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ) : tab === "gallery-manager" ? (
              <section>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">Gallery photos</h2>
                    <p className="mt-1 text-sm text-muted">
                      Upload, edit, or delete photos shown on the public gallery page. Save changes after editing.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className={`btn-secondary ${busy ? "pointer-events-none opacity-60" : "cursor-pointer"}`}>
                      <Upload className="size-4" aria-hidden />
                      Upload photo
                      <input
                        className="sr-only"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={busy}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) void uploadNewGalleryPhoto(file);
                          event.currentTarget.value = "";
                        }}
                      />
                    </label>
                    <button type="button" onClick={() => void saveContent()} className="btn-solid" disabled={busy}>
                      <Save className="size-4" aria-hidden />
                      {busy ? "Working…" : "Save changes"}
                    </button>
                  </div>
                </div>

                {(!draft.gallery || (draft.gallery as SiteContent["gallery"]).length === 0) ? (
                  <div className="mt-5 rounded-xl border border-dashed border-line px-5 py-10 text-center text-sm text-muted">
                    No gallery photos yet. Upload a photo to get started.
                  </div>
                ) : (
                  <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                    {(draft.gallery as SiteContent["gallery"]).map((item: SiteContent["gallery"][number], index: number) => (
                      <li key={item.id ?? index} className="rounded-xl border border-line bg-surface p-3">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-alt">
                          {item.src ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.src} alt={item.alt?.en || "Gallery photo"} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-sm text-muted">No image</div>
                          )}
                        </div>

                        <div className="mt-3 space-y-3">
                          <label className="block">
                            <span className="field-label">Replace photo</span>
                            <input
                              className="block w-full text-xs text-body file:mr-3 file:rounded-md file:border file:border-line file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-heading"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={busy}
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file) void uploadImage(["gallery", index, "src"], file);
                                event.currentTarget.value = "";
                              }}
                            />
                          </label>
                          <label className="block">
                            <span className="field-label">Caption (English)</span>
                            <input
                              className="field"
                              value={item.alt?.en ?? ""}
                              onChange={(e) => update(["gallery", index, "alt", "en"], e.target.value)}
                            />
                          </label>
                          <label className="block">
                            <span className="field-label">Caption (Nepali)</span>
                            <input
                              className="field"
                              value={item.alt?.ne ?? ""}
                              onChange={(e) => update(["gallery", index, "alt", "ne"], e.target.value)}
                            />
                          </label>
                          <label className="block">
                            <span className="field-label">Category</span>
                            <select
                              className="field"
                              value={item.category ?? "office"}
                              onChange={(e) => update(["gallery", index, "category"], e.target.value)}
                            >
                              <option value="office">Office</option>
                              <option value="events">Events</option>
                              <option value="community">Community</option>
                              <option value="training">Training</option>
                            </select>
                          </label>
                          <div className="flex items-center justify-between gap-3 pt-1">
                            <span className="text-xs text-muted">{item.src ? "Photo ready" : "Missing image"}</span>
                            <button
                              type="button"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-danger/30 px-3 py-2 text-xs font-semibold text-danger hover:bg-danger/5"
                              onClick={() => {
                                if (!confirm("Delete this photo from the gallery?")) return;
                                setDraft((current) => ({
                                  ...current,
                                  gallery: (current.gallery as SiteContent["gallery"]).filter((_, i) => i !== index),
                                }) as SiteContent);
                                setNotice("Photo removed. Save changes to publish.");
                              }}
                            >
                              <Trash2 className="size-3.5" aria-hidden />
                              Delete
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-5 flex justify-end">
                  <button type="button" onClick={() => void saveContent()} className="btn-solid" disabled={busy}>
                    <Save className="size-4" aria-hidden />
                    {busy ? "Working…" : "Save changes"}
                  </button>
                </div>
              </section>
            ) : selectedGroup ? (
              <section>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">{selectedGroup.title}</h2>
                    <p className="mt-1 text-sm text-muted">
                      Update the fields below, then save to publish them on the website.
                    </p>
                  </div>
                  <button type="button" onClick={() => void saveContent()} className="btn-solid" disabled={busy}>
                    {busy ? <ImagePlus className="size-4 animate-pulse" aria-hidden /> : <Save className="size-4" aria-hidden />}
                    {busy ? "Working…" : "Save changes"}
                  </button>
                </div>
                <div className="mt-5 space-y-4">
                  {selectedGroup.keys.map((key) => (
                    <EditableValue
                      key={key}
                      value={draft[key]}
                      label={labelFor(key)}
                      path={[key as string]}
                      onChange={update}
                      onUpload={uploadImage}
                    />
                  ))}
                </div>
                <div className="mt-5 flex justify-end">
                  <button type="button" onClick={() => void saveContent()} className="btn-solid" disabled={busy}>
                    <Save className="size-4" aria-hidden />
                    Save changes
                  </button>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
