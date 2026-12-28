import { use, useEffect, useState } from "react";
import { Link2, LoaderCircle, MessageSquare, RefreshCw, Unlink } from "lucide-react";
import { toast } from "react-toastify";
import { AuthContext } from "../../Auth/AuthContext";
import {
  createMessengerLinkCode,
  getArchiveStatus,
  getArchivedMessages,
  unlinkMessenger,
} from "./MessengerArchiveApi";
import { CARD, WRAP } from "../PostCollection/PostCollectionConfig";
import { ErrorNotice, PageHeading } from "../PostCollection/PostCollectionShared";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleString();
}

function webhookDiagnosticMessage(webhook) {
  if (!webhook?.postAttemptAt) {
    return "No POST has been recorded since diagnostics were enabled. Callback verification only checks the GET challenge.";
  }
  if (webhook.postOutcome === "signature_invalid") {
    const signature = webhook.signatureDiagnostics;
    if (!signature) {
      return `A POST reached the backend at ${formatDate(webhook.postAttemptAt)}, but its Meta signature was rejected.`;
    }
    if (!signature.rawBodyCaptured) {
      return "Meta POST reached the backend, but Vercel/Express did not capture the raw request body needed for signature validation.";
    }
    if (!signature.signatureHeaderPresent || !signature.signatureHeaderFormatValid) {
      return "Meta POST reached the backend, but its X-Hub-Signature-256 header is missing or malformed.";
    }
    if (!signature.appSecretConfigured) {
      return "Meta POST reached the backend, but META_APP_SECRET is not configured in the running deployment.";
    }
    return `Meta POST and raw body were received (${signature.rawBodyBytes} bytes), but their signature did not match. Confirm the running deployment uses the App Secret for this same Meta app.`;
  }
  if (webhook.postOutcome === "payload_invalid") {
    return `A POST reached the backend at ${formatDate(webhook.postAttemptAt)}, but its payload was not a Page webhook event.`;
  }
  if (webhook.postOutcome === "configuration_missing") {
    return "A POST reached the backend, but Messenger webhook configuration is incomplete.";
  }
  if (webhook.postOutcome === "checking_signature") {
    return "A POST reached the backend and is being checked.";
  }
  if (webhook.pageMatched === false) {
    return `A verified event reached the backend at ${formatDate(webhook.verifiedAt)}, but its Page ID does not match MESSENGER_PAGE_ID.`;
  }
  if (webhook.textMessageAt) {
    return `A text-message event from the EX Page reached the backend at ${formatDate(webhook.textMessageAt)}. This Page-wide signal may be another user's message or a Meta test event; it does not confirm this account's code was accepted.`;
  }
  return `A verified event from the configured Page reached the backend at ${formatDate(webhook.verifiedAt)}, but it did not contain an incoming text message.`;
}

export default function ArchiveMSGCollection() {
  const { user } = use(AuthContext);
  const codeStorageKey = user?.uid ? `messenger-archive-link-code:${user.uid}` : null;
  const [linked, setLinked] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [lastCheckedAt, setLastCheckedAt] = useState(null);
  const [messages, setMessages] = useState([]);
  const [code, setCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active || !codeStorageKey) return;
      try {
        const savedCode = window.sessionStorage.getItem(codeStorageKey);
        if (savedCode) {
          const parsedCode = JSON.parse(savedCode);
          const expiresAt = new Date(parsedCode?.expiresAt).getTime();
          if (
            typeof parsedCode?.code === "string" &&
            Number.isFinite(expiresAt) &&
            expiresAt > Date.now()
          ) {
            setCode(parsedCode);
          } else {
            window.sessionStorage.removeItem(codeStorageKey);
          }
        }
      } catch (storageError) {
        console.error("Could not restore the Messenger link code:", storageError);
        setError("Could not restore the saved link code. Generate a new one.");
      }
    });

    Promise.all([getArchiveStatus(user), getArchivedMessages(user)])
      .then(([status, archivedMessages]) => {
        if (!active) return;
        setLinked(status.linked);
        setConnectionStatus(status);
        setLastCheckedAt(new Date());
        setMessages(archivedMessages);
        if (status.codeStatus !== "waiting") {
          setCode(null);
          if (codeStorageKey) window.sessionStorage.removeItem(codeStorageKey);
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user, codeStorageKey]);

  const handleCreateCode = async () => {
    setError("");
    setBusy(true);
    try {
      const newCode = await createMessengerLinkCode(user);
      setCode(newCode);
      setConnectionStatus({
        linked: false,
        codeStatus: "waiting",
        codeExpiresAt: newCode.expiresAt,
        linkedAt: null,
      });
      if (codeStorageKey) {
        try {
          window.sessionStorage.setItem(codeStorageKey, JSON.stringify(newCode));
        } catch (storageError) {
          console.error("Could not save the Messenger link code:", storageError);
          setError("Code generated, but this browser could not save it for page reloads. Keep this page open until linked.");
          return;
        }
      }
      toast.success("Your Messenger link code is ready.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRefresh = async () => {
    setError("");
    setRefreshing(true);
    try {
      const [status, archivedMessages] = await Promise.all([
        getArchiveStatus(user),
        getArchivedMessages(user),
      ]);
      setLinked(status.linked);
      setConnectionStatus(status);
      setLastCheckedAt(new Date());
      setMessages(archivedMessages);
      if (status.linked) {
        setCode(null);
        if (codeStorageKey) window.sessionStorage.removeItem(codeStorageKey);
        toast.success("Messenger linked. Archive refreshed.");
      } else {
        if (status.codeStatus !== "waiting") {
          setCode(null);
          if (codeStorageKey) window.sessionStorage.removeItem(codeStorageKey);
        }
        toast("Not linked yet. Send the code to EX, then check again.");
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRefreshing(false);
    }
  };

  const handleUnlink = async () => {
    if (!window.confirm("Unlink this Messenger account? Previously archived messages will remain in your collection.")) return;
    setError("");
    setBusy(true);
    try {
      await unlinkMessenger(user);
      setLinked(false);
      setConnectionStatus({
        linked: false,
        codeStatus: "not_started",
        codeExpiresAt: null,
        linkedAt: null,
      });
      setLastCheckedAt(new Date());
      setCode(null);
      if (codeStorageKey) window.sessionStorage.removeItem(codeStorageKey);
      toast.success("Messenger account unlinked.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="Dashboard / Archive MSG Collection"
        title="Archive MSG Collection"
        description="Privately archive messages you send to the shared EX Facebook Page."
      />
      <main className={`${WRAP} space-y-6 py-8`}>
        <ErrorNotice>{error}</ErrorNotice>

        <section className={CARD} aria-labelledby="messenger-link-heading">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-[#f2eaff] p-2 text-[#6D28D9]">
              <MessageSquare size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="messenger-link-heading" className="m-0 text-base font-semibold text-[#28223b]">
                Connect your Messenger account
              </h2>
              <p className="mt-2 mb-0 text-sm leading-6 text-[#777187]">
                {linked
                  ? "Your Messenger account is linked. New text messages you send to EX will appear below."
                  : "Generate a one-time code, then send it to the EX Page from the Messenger account you want to connect."}
              </p>
              <div
                className={`mt-3 rounded-lg px-3 py-2 text-xs leading-5 ${
                  connectionStatus?.linked
                    ? "bg-green-50 text-green-800"
                    : connectionStatus?.codeStatus === "waiting"
                      ? "bg-amber-50 text-amber-900"
                      : "bg-[#f7f6f9] text-[#615b6d]"
                }`}
                role="status"
                aria-live="polite"
              >
                {connectionStatus?.linked
                  ? `Confirmed: EX delivered the link message and this Messenger account is connected${connectionStatus.linkedAt ? ` at ${formatDate(connectionStatus.linkedAt)}` : ""}.`
                  : connectionStatus?.codeStatus === "waiting"
                    ? "Waiting for confirmation: the code is active, but the backend has not received and accepted it from EX yet."
                    : loading
                      ? "Checking connection status…"
                      : "No active link code. Generate a code to begin."}
                {lastCheckedAt && (
                  <span className="ml-1">Last checked {formatDate(lastCheckedAt)}.</span>
                )}
              </div>
              <div className="mt-2 rounded-lg border border-[#e3e0e8] bg-white px-3 py-2 text-xs leading-5 text-[#615b6d]" role="status">
                <strong>Webhook check:</strong> {webhookDiagnosticMessage(connectionStatus?.webhook)}
              </div>
              {code && !linked && (
                <div className="mt-4 rounded-lg border border-[#e3e0e8] bg-[#faf9fc] p-4">
                  <p className="m-0 text-xs text-[#777187]">Send this code privately to EX within 10 minutes:</p>
                  <p className="my-2 font-mono text-2xl font-bold tracking-widest text-[#6D28D9]">{code.code}</p>
                  <p className="m-0 text-xs text-[#777187]">Expires {formatDate(code.expiresAt)}. The code is single-use.</p>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {!linked ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5521ad] disabled:cursor-not-allowed disabled:opacity-60"
                    onClick={handleCreateCode}
                    disabled={busy || loading}
                  >
                    {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Link2 size={15} />}
                    {code ? "Generate a new code" : "Generate link code"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    onClick={handleUnlink}
                    disabled={busy}
                  >
                    {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Unlink size={15} />}
                    Unlink Messenger
                  </button>
                )}
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-[#e3e0e8] px-4 py-2.5 text-sm font-semibold text-[#514a61] transition hover:bg-[#faf9fc] disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={handleRefresh}
                  disabled={refreshing || loading || busy}
                >
                  {refreshing
                    ? <LoaderCircle size={15} className="animate-spin" />
                    : <RefreshCw size={15} />}
                  Check status & refresh messages
                </button>
              </div>
              <p className="mt-3 mb-0 text-xs leading-5 text-[#777187]">
                Keep the code private. EX uses it once to associate your Messenger sender with your signed-in account. Do not send sensitive information to the Page.
              </p>
            </div>
          </div>
        </section>

        <section className={`${CARD} !p-0`} aria-labelledby="archived-messages-heading">
          <div className="border-b border-[#eeebf1] px-5 py-4">
            <h2 id="archived-messages-heading" className="m-0 text-base font-semibold text-[#28223b]">
              Your archived messages
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#777187]">
              Only messages linked to your signed-in account are shown.
            </p>
          </div>
          {loading ? (
            <div className="flex items-center justify-center gap-2 p-10 text-sm text-[#777187]" role="status">
              <LoaderCircle size={16} className="animate-spin" /> Loading your messages…
            </div>
          ) : messages.length ? (
            <ul className="m-0 list-none p-0">
              {messages.map((message, index) => (
                <li key={message.id} className={`px-5 py-4 ${index ? "border-t border-[#eeebf1]" : ""}`}>
                  <p className="m-0 whitespace-pre-wrap break-words text-sm leading-6 text-[#28223b]">{message.text}</p>
                  <time className="mt-2 block text-xs text-[#777187]" dateTime={new Date(message.receivedAt).toISOString()}>
                    {formatDate(message.receivedAt)}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 p-8 text-center text-sm text-[#777187]">
              No archived messages yet. Link your account and send a message to the EX Page.
            </p>
          )}
        </section>
      </main>
    </>
  );
}
