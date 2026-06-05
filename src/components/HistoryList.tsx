import { formatUnixTimestamp, getTxExplorerUrl, shortenAddress } from "../lib/format";
import type { GuestbookEntry } from "../types/guestbook";

type HistoryListProps = {
  entries: GuestbookEntry[];
  isLoading: boolean;
  error: string;
  canRead: boolean;
  onRefresh: () => void;
};

export function HistoryList({ entries, isLoading, error, canRead, onRefresh }: HistoryListProps) {
  return (
    <section className="card">
      <div className="history-header">
        <h2>Guestbook History</h2>
        <button
          type="button"
          className="button ghost"
          onClick={() => onRefresh()}
          disabled={!canRead || isLoading}
        >
          {isLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {!canRead && (
        <p className="status error">Set VITE_CONTRACT_ADDRESS in env to load history.</p>
      )}
      {error && <p className="status error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>User</th>
              <th>Message</th>
              <th>Tx Hash</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-row">
                  {isLoading ? "Loading messages..." : "No messages found yet."}
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.txHash}>
                  <td>{formatUnixTimestamp(entry.timestamp)}</td>
                  <td>{shortenAddress(entry.user)}</td>
                  <td>{entry.message}</td>
                  <td>
                    <a
                      className="tx-link"
                      href={getTxExplorerUrl(entry.txHash)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {shortenAddress(entry.txHash)}
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
