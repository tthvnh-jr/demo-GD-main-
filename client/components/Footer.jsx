export default function Footer(){
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>© {new Date().getFullYear()} MOSSD. All rights reserved.</p>
        <div className="flex gap-3 wrap">
          <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
          <span className="text-muted">Contact: 0922393339</span>
        </div>
      </div>
    </footer>
  );
}
