import { useState } from "react";
import type { FormEvent } from "react";
import { shortenAddress } from "../lib/format";

type MessageFormProps = {
  connectedAddress?: string;
  canSubmit: boolean;
  isPending: boolean;
  isConfirming: boolean;
  isSuccess: boolean;
  isError: boolean;
  statusText: string;
  errorMessage?: string;
  txHash?: string;
  onSubmitMessage: (message: string) => void;
  onSubmitted?: () => void;
};

export function MessageForm({
  connectedAddress,
  canSubmit,
  isPending,
  isConfirming,
  isSuccess,
  isError,
  statusText,
  errorMessage,
  txHash,
  onSubmitMessage,
  onSubmitted,
}: MessageFormProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      return;
    }

    onSubmitMessage(trimmed);
    setMessage("");
    onSubmitted?.();
  };

  return (
    <section className="card">
      <h2>Leave a Message</h2>
      <form className="message-form" onSubmit={handleSubmit}>
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Write something for the Arc guestbook..."
          rows={4}
          maxLength={280}
          disabled={!canSubmit || isPending || isConfirming}
          required
        />
        <div className="form-footer">
          <span>{message.length}/280</span>
          <button
            type="submit"
            className="button primary"
            disabled={!canSubmit || !connectedAddress || isPending || isConfirming || !message.trim()}
          >
            {isPending || isConfirming ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>

      {!!statusText && <p className="status info">{statusText}</p>}
      {isSuccess && txHash && (
        <p className="status success">Success. Tx: {shortenAddress(txHash)}</p>
      )}
      {isError && <p className="status error">{errorMessage || "Transaction failed."}</p>}
    </section>
  );
}
