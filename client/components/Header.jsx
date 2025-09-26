import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

export default function Header(){
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  const [aboutOpen, setAboutOpen] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Reservation form state
  const [rPhone, setRPhone] = useState("");
  const [rName, setRName] = useState("");
  const [rTime, setRTime] = useState(18);
  const [rDate, setRDate] = useState("");
  const [rSize, setRSize] = useState(2);
  const [rError, setRError] = useState("");
  const [rInfo, setRInfo] = useState(null);

  useEffect(()=>{
    if(!reserveOpen) return;
    fetch('/api/ping').then(r=>r.json()).then(d=>{
      setRInfo({ message: d?.message||'Service ok', remaining: 5 });
    }).catch(()=> setRInfo({ message: 'Offline mode', remaining: 3 }));
  },[reserveOpen]);

  function submitReservation(e){
    e.preventDefault();
    setRError("");
    if(!/^0\d{9}$/.test(rPhone)) return setRError('Số điện thoại không hợp lệ');
    if(!rName.trim()) return setRError('Vui lòng nhập tên');
    if(!rDate) return setRError('Vui lòng chọn ngày');
    if(rSize<=0) return setRError('Số người không hợp lệ');
    const raw = localStorage.getItem('mossd_reservations');
    const arr = raw? JSON.parse(raw): [];
    if(arr.length >= 20) { setRError('Đã hết lượt đặt bàn hôm nay'); return; }
    arr.push({ id: crypto.randomUUID(), phone: rPhone, name: rName.trim(), time: rTime, date: rDate, size: rSize, createdAt: new Date().toISOString() });
    localStorage.setItem('mossd_reservations', JSON.stringify(arr));
    alert('Đã gửi yêu cầu đặt bàn');
    setReserveOpen(false);
  }

  // Menu data (view-only)
  const menuData = useMemo(()=> ([
    { id: '1', name: 'Beef Pho', price: 80000, img: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop' },
    { id: '2', name: 'Grilled Chicken', price: 120000, img: 'https://images.unsplash.com/photo-1604908554007-59a3c49d5d9b?q=80&w=600&auto=format&fit=crop' },
    { id: '3', name: 'Vegan Salad', price: 90000, img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=600&auto=format&fit=crop' },
    { id: '4', name: 'Spicy Ramen', price: 110000, img: 'https://images.unsplash.com/photo-1604908176997-4316c742b862?q=80&w=600&auto=format&fit=crop' },
  ]),[]);

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="brand" onClick={(e)=>{ e.preventDefault(); window.location.href = '/'; }}>
          <div className="brand-badge">MOSSD</div>
          <span className="hide-sm">Meal Ordering Support System</span>
        </Link>
        <nav className="nav">
          <NavLink to="/" className={({isActive})=> isActive? "button primary" : "button"}>Trang nhân sự</NavLink>
          <NavLink to="/menu" className={({isActive})=> isActive? "button primary" : "button"}>Menu</NavLink>
          {isHome && (
            <>
              <button className="button" onClick={()=> setAboutOpen(true)}>About Us</button>
              <button className="button" onClick={()=> setReserveOpen(true)}>Reservation</button>
              <button className="button" onClick={()=> setMenuOpen(true)}>Xem nhanh Menu</button>
            </>
          )}
        </nav>
      </div>

      {aboutOpen && (
        <Sidebar onClose={()=> setAboutOpen(false)} title="About Us">
          <div className="grid" style={{ gap: 8 }}>
            <p>Nhà hàng MOSSD phục vụ món Á hiện đại, ưu tiên nguyên liệu tươi mỗi ngày và quy trình chế biến chuẩn an toàn.</p>
            <p>Không gian ấm cúng, hiện đại, phù hợp cho gia đình, gặp gỡ bạn bè và tiếp khách.</p>
            <p>Giờ mở cửa: 10:00 - 22:00. Khuyến nghị đặt bàn trước giờ cao điểm.</p>
          </div>
        </Sidebar>
      )}

      {reserveOpen && (
        <Sidebar onClose={()=> setReserveOpen(false)} title="Reservation">
          {rInfo && <div className="text-sm text-muted" style={{ marginBottom: 8 }}>Trạng thái: {rInfo.message} • Lượt còn: {rInfo.remaining}</div>}
          <form className="grid" style={{ gap: 10 }} onSubmit={submitReservation}>
            <div><label className="label">Số điện thoại</label><input className="input" placeholder="0xxxxxxxxx" value={rPhone} onChange={e=>setRPhone(e.target.value)} /></div>
            <div><label className="label">Tên</label><input className="input" placeholder="Họ và tên" value={rName} onChange={e=>setRName(e.target.value)} /></div>
            <div><label className="label">Giờ: {rTime}:00</label><input className="input" type="range" min="10" max="21" value={rTime} onChange={e=> setRTime(parseInt(e.target.value))} /></div>
            <div><label className="label">Ngày</label><input className="input" type="date" value={rDate} onChange={e=> setRDate(e.target.value)} /></div>
            <div><label className="label">Số người: {rSize}</label><input className="input" type="range" min="1" max="20" value={rSize} onChange={e=> setRSize(parseInt(e.target.value))} /></div>
            {rError && <div className="text-sm" style={{ color: '#dc2626' }}>{rError}</div>}
            <button className="button primary" type="submit">Đặt bàn</button>
          </form>
        </Sidebar>
      )}

      {menuOpen && (
        <Sidebar onClose={()=> setMenuOpen(false)} title="Menu" wide>
          <div className="grid grid-3">
            {menuData.map(m=> (
              <div key={m.id} className="card">
                {m.img && <img src={m.img} alt={m.name} />}
                <div className="card-content">
                  <div className="font-medium">{m.name}</div>
                  <div className="text-sm text-muted">{m.price.toLocaleString()}₫</div>
                  <div className="text-xs text-muted" style={{ marginTop: 6 }}>Chỉ xem, không thể đặt tại đây</div>
                </div>
              </div>
            ))}
          </div>
        </Sidebar>
      )}
    </header>
  );
}

function Sidebar({ title, onClose, children, wide }){
  return (
    <div className="sidebar-overlay" onClick={(e)=>{ if(e.target.classList.contains('sidebar-overlay')) onClose(); }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50 }}>
      <div className="sidebar-panel" style={{ position: 'absolute', top: 16, bottom: 16, right: 16, width: wide? 560: 380, maxWidth: '100%', background: 'white', boxShadow: '0 0 0 1px #e5e7eb', display: 'flex', flexDirection: 'column', borderRadius: 12 }}>
        <div className="flex justify-between items-center" style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>
          <div className="font-medium">{title}</div>
          <button className="button" onClick={onClose}>Đóng</button>
        </div>
        <div style={{ padding: 16, overflow: 'auto' }}>{children}</div>
      </div>
    </div>
  );
}
