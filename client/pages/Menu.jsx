export default function Menu(){
  return (
    <div>
      <section style={{ borderBottom: '1px solid #e5e7eb' }}>
        <div className="container" style={{ padding: '48px 0' }}>
          <h1 className="font-bold" style={{ fontSize: 24 }}>Giới thiệu về quán</h1>
          <p className="text-muted mt-2">Banner & View menu (chỉ xem, không đặt món)</p>
          <div className="mt-4 border" style={{ borderRadius: 12, overflow: 'hidden' }}>
            <img alt="banner" src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1600&auto=format&fit=crop"/>
          </div>
        </div>
      </section>
      <section className="container" style={{ padding: '32px 0' }}>
        <h2 className="font-medium">Best sellers</h2>
        <div className="grid grid-3 mt-4">
          {["Beef Pho","Grilled Chicken","Vegan Salad"].map(t=> (
            <div key={t} className="card"><div className="card-header">{t}</div><div className="card-content">Ngon nhất tháng này.</div></div>
          ))}
        </div>
        <h2 className="font-medium mt-6">Good deals</h2>
        <div className="grid grid-2 mt-4">
          {["Combo Lunch","Happy Hour"].map(t=> (
            <div key={t} className="card"><div className="card-header">{t}</div><div className="card-content">Ưu đãi hấp dẫn.</div></div>
          ))}
        </div>
        <h2 className="font-medium mt-6">Sale of the month</h2>
        <div className="grid grid-2 mt-4">
          {["Salmon Bowl","Ramen Spicy"].map(t=> (
            <div key={t} className="card"><div className="card-header">{t}</div><div className="card-content">Giảm giá đặc biệt.</div></div>
          ))}
        </div>
      </section>
    </div>
  );
}
