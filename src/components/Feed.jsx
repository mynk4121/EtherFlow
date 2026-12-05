import { explorerAddress, moodFor } from "../lib/config.js";
import { formatEth, shortAddress, timeAgo } from "../lib/format.js";
import Art from "./Art.jsx";

function Person({ address, you }) {
  return (
    <a className="person" href={explorerAddress(address)} target="_blank" rel="noopener noreferrer" title={address}>
      <Art seed={address.toLowerCase()} className="avatar" />
      {you ? "You" : shortAddress(address)}
    </a>
  );
}

function NoteCard({ t, me }) {
  const mood = moodFor(t.keyword);
  const fromMe = me && t.from.toLowerCase() === me;
  const toMe = me && t.to.toLowerCase() === me;

  return (
    <article className={`note ${fromMe || toMe ? "note--mine" : ""}`}>
      <div className="note-mood" aria-hidden="true">
        {mood ? mood.emoji : "💌"}
      </div>
      <div className="note-body">
        <p className="note-line">
          <Person address={t.from} you={fromMe} /> <span className="muted">sent</span>{" "}
          <strong className="note-amount">{formatEth(t.amount)} test ETH</strong> <span className="muted">to</span>{" "}
          <Person address={t.to} you={toMe} />
        </p>
        {t.message ? <p className="note-text">{t.message}</p> : <p className="note-text note-text--empty">No note</p>}
        <p className="note-meta">
          <time dateTime={new Date(t.timestamp * 1000).toISOString()}>{timeAgo(t.timestamp)}</time>
          {mood && <span> · {mood.label}</span>}
          {!mood && t.keyword && <span> · #{t.keyword}</span>}
        </p>
      </div>
    </article>
  );
}

export default function Feed({ feed, account }) {
  const me = account?.toLowerCase();

  return (
    <section className="card feed" aria-labelledby="feed-title">
      <div className="feed-head">
        <div>
          <h2 id="feed-title">Recent notes from everyone</h2>
          <p className="muted small">
            Read live from the public record.{" "}
            {feed.status === "ready" && (
              <>
                {feed.total} {feed.total === 1 ? "note" : "notes"} so far.
              </>
            )}
          </p>
        </div>
        <button type="button" className="btn btn--small" onClick={feed.refresh} aria-label="Refresh the list">
          ↻ Refresh
        </button>
      </div>

      {feed.status === "loading" && (
        <div className="notes">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="note note--skeleton" />
          ))}
        </div>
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
        <div className="empty">
          <p className="empty-emoji" aria-hidden="true">
            📭
          </p>
          <p>
            <strong>No notes yet.</strong>
          </p>
          <p className="muted">Be the first! Your note will show up here for everyone to see.</p>
        </div>
      )}

      {feed.status === "ready" && feed.transfers.length > 0 && (
        <>
          <div className="notes">
            {feed.transfers.map((t, i) => (
              <NoteCard key={`${t.from}-${t.timestamp}-${i}`} t={t} me={me} />
            ))}
          </div>
          {feed.hasMore && (
            <button type="button" className="btn btn--block" onClick={feed.loadMore} disabled={feed.loadingMore}>
              {feed.loadingMore ? "Loading…" : "Show older notes"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
