export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-brand">scooos<span>.</span>perspective</div>
          <p className="small" style={{ maxWidth: 420, margin: "6px 0 0" }}>
            A safe, private space for feelings that deserve to be heard — without judgement.
          </p>
        </div>
        <div className="footer-links">
          <a href="#share">Share your story</a>
          <a href="#how">How it works</a>
          <a href="#stories">Stories</a>
          <a href="https://www.instagram.com/scooos.perspective/" target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>
      <div className="container" style={{ marginTop: 18 }}>
        <p className="small">You don’t have to explain why you feel that way. Just tell us how you feel.</p>
      </div>
    </footer>
  );
}
