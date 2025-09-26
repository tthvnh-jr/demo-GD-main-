export default function NotFound(){
  return (
    <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', background: '#f3f4f6' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 32, marginBottom: 12 }}>404</h1>
        <p className="text-muted" style={{ marginBottom: 12 }}>Oops! Page not found</p>
        <a href="/">Return to Home</a>
      </div>
    </div>
  );
}
