import { explorerAddress } from "../lib/config.js";
import { formatEth, shortAddress, timeAgo } from "../lib/format.js";
import Art from "./Art.jsx";

function TransferCard({ t, highlight }) {
  const seed = `${t.keyword || t.message}|${t.from}|${t.timestamp}`;
  return (
    <article className={`transfer ${highlight ? "transfer--you" : ""}`}>
      <Art seed={seed} className="transfer-art" />
      <div className="transfer-body">
        <p className="amount">
          {formatEth(t.amount)} <span>ETH</span>
        </p>
        <p className="route">
          <a href={explorerAddress(t.from)} target="_blank" rel="noopener noreferrer">
            {shortAddress(t.from)}
          </a>
          <span aria-label="to"> → </span>
          <a href={explorerAddress(t.to)} target="_blank" rel="noopener noreferrer">
            {shortAddress(t.to)}
          </a>
        </p>
        {t.message && <p className="message">“{t.message}”</p>}
        <p className="meta">
          {t.keyword && <span className="tag">#{t.keyword}</span>}
          <time dateTime={new Date(t.timestamp * 1000).toISOString()}>{timeAgo(t.timestamp)}</time>
        </p>
      </div>
    </article>
  );
}

export default function Feed({ feed, account }) {
  const mine = account?.toLowerCase();

  return (
    <section className="panel feed" aria-labelledby="feed-title">
      <div className="feed-head">
        <h2 id="feed-title">Live transfers</h2>
        {feed.status === "ready" && <span className="muted small">{feed.total} total · updates every 30s</span>}
      </div>

      {feed.status === "loading" && (
        <div className="feed-grid">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="transfer transfer--skeleton" />
          ))}
        </div>
      )}

      {feed.status === "not-configured" && (
        <p className="empty">Transfers will appear here once the contract is connected.</p>
      )}

      {feed.status === "error" && (
        <div className="empty">
          <p>{feed.error}</p>
          <button type="button" className="btn" onClick={feed.refresh}>
            Try again
          </button>
        </div>
      )}

      {feed.status === "ready" && feed.transfers.length === 0 && (
        <p className="empty">No transfers yet. Be the first to send one!</p>
      )}

      {feed.status === "ready" && feed.transfers.length > 0 && (
        <>
          <div className="feed-grid">
            {feed.transfers.map((t, i) => (
              <TransferCard
                key={`${t.from}-${t.timestamp}-${i}`}
                t={t}
                highlight={mine && (t.from.toLowerCase() === mine || t.to.toLowerCase() === mine)}
              />
            ))}
          </div>
          {feed.hasMore && (
            <button type="button" className="btn btn--block" onClick={feed.loadMore} disabled={feed.loadingMore}>
              {feed.loadingMore ? "Loading…" : "Load more"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
