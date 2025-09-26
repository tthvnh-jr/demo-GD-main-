import { useMemo, useState } from "react";

const DISH_KEY = "mossd_dishes";
const PAY_KEY = "mossd_payments";
const ORD_KEY = "mossd_orders";

function load(key, def){ try { const raw = localStorage.getItem(key); return raw? JSON.parse(raw): def; } catch { return def; } }

const DEFAULT_DISHES = [
  { id: "1", name: "Grilled Chicken Bowl", desc: "Protein-rich bowl", img: "https://images.unsplash.com/photo-1604908554007-59a3c49d5d9b?q=80&w=800&auto=format&fit=crop", calories: 520, price: 120000, tags: ["healthy","protein"] },
  { id: "2", name: "Vegan Salad", desc: "Fresh greens", img: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=800&auto=format&fit=crop", calories: 340, price: 90000, tags: ["vegan","light"] },
  { id: "3", name: "Beef Pho", desc: "Vietnamese soup", img: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop", calories: 610, price: 80000, tags: ["soup","classic"] },
  { id: "4", name: "Spicy Ramen", desc: "Rich broth", img: "https://images.unsplash.com/photo-1557872943-16a5ac26437b?q=80&w=800&auto=format&fit=crop", calories: 700, price: 110000, tags: ["spicy","noodles"] },
];

const TAGS = ["all","healthy","protein","vegan","light","soup","classic","spicy","noodles"];

function loadDishes(){ const admin = load(DISH_KEY, []); const mapped = admin.filter(d=> d.visible).map(d=> ({ id: d.id, name: d.name, price: d.price, desc: "Món theo menu", img: DEFAULT_DISHES[0].img, calories: 500, tags: ["classic"] })); return [...DEFAULT_DISHES, ...mapped.filter(m=> !DEFAULT_DISHES.find(x=> x.id===m.id))]; }

export default function Customer(){
  const [phone, setPhone] = useState("");
  const [isLogged, setLogged] = useState(false);
  const [qr, setQr] = useState("");
  const [filter, setFilter] = useState("all");
  const [cart, setCart] = useState([]);
  const [payment, setPayment] = useState("momo");
  const [split, setSplit] = useState(false);
  const [status, setStatus] = useState("created");

  // Sidebars
  const [showCart, setShowCart] = useState(false);
  const [showPay, setShowPay] = useState(false);

  const [showPersonalize, setShowPersonalize] = useState(false);
  const [bmi, setBmi] = useState(null);
  const [diet, setDiet] = useState("");
  const [likes, setLikes] = useState("");
  const [recommendTags, setRecommendTags] = useState(null);

  const dishes = useMemo(()=> loadDishes(), []);
  const visibleDishes = useMemo(()=>{
    const base = filter==='all'? dishes : dishes.filter(d=> d.tags.includes(filter));
    if(!recommendTags || recommendTags.length===0) return base; return base.filter(d=> recommendTags.some(t=> d.tags.includes(t)));
  }, [filter, recommendTags, dishes]);

  const subtotal = useMemo(()=> cart.reduce((sum, it)=> sum + (it.dish.price + it.addons.reduce((s,a)=> s+a.price, 0))*it.qty, 0), [cart]);

  function addToCart(item){
    setCart(prev=> {
      const idx = prev.findIndex(it=> it.dish.id===item.dish.id && it.size===item.size && it.spicy===item.spicy);
      if(idx>=0){ const copy=[...prev]; copy[idx] = { ...copy[idx], qty: copy[idx].qty + item.qty }; return copy; }
      return [...prev, item];
    });
    setShowCart(true);
  }

  function checkout(){
    if(!qr){ alert('Vui lòng nhập QR bàn'); return; }
    if(!isLogged && !/^0\d{9}$/.test(phone)){ alert('SĐT không hợp lệ'); return; }
    if(cart.length===0){ alert('Giỏ hàng trống'); return; }
    const pays = load(PAY_KEY, []); pays.push({ id: crypto.randomUUID(), amount: subtotal, method: payment, createdAt: new Date().toISOString(), table: qr, phone }); localStorage.setItem(PAY_KEY, JSON.stringify(pays));
    const ords = load(ORD_KEY, []); for(const it of cart){ ords.push({ dishId: it.dish.id, qty: it.qty, createdAt: new Date().toISOString()}); } localStorage.setItem(ORD_KEY, JSON.stringify(ords));
    setStatus('confirmed'); alert('Đặt món thành công');
    setShowPay(false);
  }

  return (
    <div className="container" style={{ padding: '32px 0' }}>
      <div className="card">
        <div className="card-header">MOSSD – Customer</div>
        <div className="card-content flex wrap gap-3 items-end justify-between">
          {!isLogged ? (
            <div className="flex gap-3 items-end">
              <div><label className="label">Số điện thoại</label><input className="input" placeholder="0xxxxxxxxx" value={phone} onChange={e=>setPhone(e.target.value)} style={{ width: 180 }}/></div>
              <button className="button primary" onClick={()=>{ if(!/^0\d{9}$/.test(phone)) return alert('SĐT không hợp lệ'); setLogged(true); }}>Đăng nhập</button>
              <button className="button" onClick={()=> setLogged(true)}>Bỏ qua</button>
            </div>
          ) : (<div className="text-muted text-sm">Xin chào{phone?`, ${phone}`:'!'}</div>)}
          <div className="flex gap-3 items-end">
            <div><label className="label">QR bàn</label><input className="input" placeholder="Nhập mã QR" value={qr} onChange={e=>setQr(e.target.value)} style={{ width: 140 }}/></div>
            <button className="button">Quét</button>
            <button className="button" onClick={()=> setShowCart(true)}>Xem đơn đã đặt</button>
            <button className="button" onClick={()=> alert('Đã gửi yêu cầu, vui lòng chờ trong giây lát')}>Gọi nhân viên</button>
            <button className="button primary" onClick={()=> setShowPay(true)}>Thanh toán</button>
          </div>
        </div>
      </div>

      <div className="card mt-4">
        <div className="card-header flex justify-between items-center">
          <div>Cá nhân hoá món ăn</div>
          <button className="button" onClick={()=> setShowPersonalize(v=>!v)}>{showPersonalize? 'Đóng':'Cá nhân hoá'}</button>
        </div>
        {showPersonalize && (
          <div className="card-content grid">
            <div className="grid grid-2" style={{ maxWidth: 520 }}>
              <div><label className="label" htmlFor="h">Chiều cao (cm)</label><input id="h" className="input" type="number" placeholder="170"/></div>
              <div><label className="label" htmlFor="w">Cân nặng (kg)</label><input id="w" className="input" type="number" placeholder="65"/></div>
              <div className="grid" style={{ gridColumn: '1 / -1' }}><label className="label">Nhu cầu ăn uống</label><input className="input" value={diet} onChange={e=>setDiet(e.target.value)} placeholder="Healthy, giảm cân, tăng cơ..."/></div>
              <div className="grid" style={{ gridColumn: '1 / -1' }}><label className="label">Sở thích</label><input className="input" value={likes} onChange={e=>setLikes(e.target.value)} placeholder="spicy, soup..."/></div>
            </div>
            <div className="flex gap-2 mt-2">
              <button className="button primary" onClick={()=>{
                const h = Number(document.getElementById('h').value || 0);
                const w = Number(document.getElementById('w').value || 0);
                if(!h||!w) return alert('Nhập đủ chiều cao/cân nặng');
                const val = Number((w/Math.pow(h/100,2)).toFixed(1)); setBmi(val);
                const tags=[]; if(val>=25) tags.push('healthy','light','vegan'); if(val<18.5) tags.push('protein'); if(likes.toLowerCase().includes('spicy')) tags.push('spicy'); if(likes.toLowerCase().includes('soup')) tags.push('soup');
                setRecommendTags(Array.from(new Set(tags)));
              }}>Submit</button>
              {recommendTags && <button className="button" onClick={()=>{ setRecommendTags(null); setBmi(null); }}>Reset</button>}
            </div>
            {bmi!==null && <div className="text-sm text-muted">BMI của bạn: <b>{bmi}</b> • Gợi ý theo tag: {recommendTags?.join(', ')||'—'}</div>}
          </div>
        )}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 360px', gap: 16, marginTop: 16 }}>
        <div>
          <div className="card">
            <div className="card-header">Menu</div>
            <div className="card-content">
              <div className="flex gap-2 wrap" style={{ marginBottom: 12 }}>
                {TAGS.map(t=> <button key={t} className={`button ${filter===t?'primary':''}`} onClick={()=> setFilter(t)} style={{ textTransform: 'capitalize' }}>{t}</button>)}
              </div>
              <div className="grid grid-3">
                {visibleDishes.map(d=> <Dish key={d.id} dish={d} onAdd={addToCart}/>) }
              </div>
            </div>
          </div>
        </div>
        <aside>
          <div className="card">
            <div className="card-header flex justify-between items-center"><div>Giỏ hàng</div><div className="text-sm text-muted">Chia hóa đơn <input type="checkbox" checked={split} onChange={e=>setSplit(e.target.checked)} /></div></div>
            <div className="card-content grid">
              {cart.length===0? <p className="text-sm text-muted">Chưa có món nào.</p> : (
                <div className="grid">
                  {cart.map((it, idx)=> (
                    <div key={idx} className="border rounded" style={{ padding: 12 }}>
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium">{it.dish.name} × {it.qty}</div>
                          <div className="text-sm text-muted">Size {it.size} • {it.spicy}{it.addons.length?` • +${it.addons.map(a=>a.name).join(', ')}`:''}</div>
                        </div>
                        <div className="font-medium">{((it.dish.price + it.addons.reduce((s,a)=> s+a.price,0))*it.qty).toLocaleString()}₫</div>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between font-medium" style={{ paddingTop: 8, borderTop: '1px solid #e5e7eb' }}><span>Tạm tính</span><span>{subtotal.toLocaleString()}₫</span></div>
                  <OrderStatus status={status} onNext={()=> setStatus(nextStatus(status))} />
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {showCart && (
        <Drawer title="Đơn đã đặt" onClose={()=> setShowCart(false)}>
          {cart.length===0? <p className="text-sm text-muted">Chưa có món nào.</p> : (
            <div className="grid" style={{ gap: 10 }}>
              {cart.map((it, idx)=> (
                <div key={idx} className="border rounded" style={{ padding: 12 }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{it.dish.name} × {it.qty}</div>
                      <div className="text-sm text-muted">Size {it.size} • {it.spicy}{it.addons.length?` • +${it.addons.map(a=>a.name).join(', ')}`:''}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="font-medium">{((it.dish.price + it.addons.reduce((s,a)=> s+a.price,0))*it.qty).toLocaleString()}₫</div>
                      <button className="button warn" onClick={()=> setCart(prev=> prev.filter((_,i)=> i!==idx))}>Xóa</button>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex justify-between font-medium" style={{ paddingTop: 8, borderTop: '1px solid #e5e7eb' }}><span>Tạm tính</span><span>{subtotal.toLocaleString()}₫</span></div>
            </div>
          )}
        </Drawer>
      )}

      {showPay && (
        <Drawer title="Thanh toán" onClose={()=> setShowPay(false)}>
          {cart.length===0? <p className="text-sm text-muted">Chưa có món nào để thanh toán.</p> : (
            <div className="grid" style={{ gap: 10 }}>
              <div className="grid">
                {cart.map((it, idx)=> (
                  <div key={idx} className="border rounded" style={{ padding: 12 }}>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{it.dish.name} × {it.qty}</div>
                        <div className="text-sm text-muted">Size {it.size} • {it.spicy}{it.addons.length?` • +${it.addons.map(a=>a.name).join(', ')}`:''}</div>
                      </div>
                      <div className="font-medium">{((it.dish.price + it.addons.reduce((s,a)=> s+a.price,0))*it.qty).toLocaleString()}₫</div>
                    </div>
                    <div className="grid" style={{ marginTop: 8 }}>
                      <label className="label">Ghi chú</label>
                      <input className="input" placeholder="Ví dụ: ít đường, thêm đá" />
                    </div>
                  </div>
                ))}
                <div className="flex justify-between font-medium" style={{ paddingTop: 8, borderTop: '1px solid #e5e7eb' }}><span>Tổng</span><span>{subtotal.toLocaleString()}₫</span></div>
              </div>
              <div className="grid">
                <label className="label">Phương thức thanh toán</label>
                <div className="flex gap-2 wrap">
                  {['momo','bank','cash'].map(p=> (
                    <label key={p} className="border rounded" style={{ padding: '6px 10px', cursor: 'pointer', background: payment===p? '#ecfdf5':'white' }}>
                      <input type="radio" name="pay-drawer" value={p} checked={payment===p} onChange={()=> setPayment(p)} /> {p}
                    </label>
                  ))}
                </div>
              </div>
              <button className="button primary" onClick={checkout}>Thanh toán</button>
            </div>
          )}
        </Drawer>
      )}
    </div>
  );
}

function nextStatus(s){ const arr=['created','confirmed','cooking','serving','done']; const i=arr.indexOf(s); return arr[Math.min(i+1, arr.length-1)]; }
function OrderStatus({ status, onNext }){
  const steps=[{ key:'created',label:'Đã tạo' },{ key:'confirmed',label:'Xác nhận' },{ key:'cooking',label:'Đang nấu' },{ key:'serving',label:'Đang phục vụ' },{ key:'done',label:'Hoàn thành' }];
  return (
    <div>
      <div className="text-sm font-medium mt-2">Trạng thái đơn</div>
      <div className="flex justify-between" style={{ gap: 8 }}>
        {steps.map((s,i)=> (
          <div key={s.key} className="text-sm" style={{ textAlign: 'center', color: status===s.key? '#16a34a': '#6b7280' }}>
            <div className="border rounded" style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', background: status===s.key? '#16a34a':'white', color: status===s.key? 'white':'#111827' }}>{i+1}</div>
            <div style={{ marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
      {status!=='done' && <button className="button" style={{ marginTop: 8 }} onClick={onNext}>Cập nhật trạng thái tiếp theo</button>}
    </div>
  );
}

function Dish({ dish, onAdd }){
  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState('M');
  const [spicy, setSpicy] = useState('Medium');
  const [addons, setAddons] = useState([]);

  const price = dish.price + addons.reduce((s,a)=> s+a.price, 0);

  function toggleAddon(a){ setAddons(prev=> prev.find(x=> x.name===a.name)? prev.filter(x=> x.name!==a.name): [...prev, a]); }

  return (
    <div className="card">
      <div><img src={dish.img} alt={dish.name} /></div>
      <div className="card-content">
        <div className="flex justify-between items-start">
          <div>
            <div className="font-medium">{dish.name}</div>
            <div className="text-sm text-muted">{dish.desc}</div>
            <div className="text-sm text-muted mt-2">{dish.calories} kcal</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="font-medium">{dish.price.toLocaleString()}₫</div>
            {!open ? (
              <button className="button sm mt-2" onClick={()=> setOpen(true)}>Chọn món</button>
            ) : (
              <div className="grid" style={{ marginTop: 8 }}>
                <div>
                  <div className="label">Size</div>
                  {['S','M','L'].map(s=> (
                    <label key={s} className="border rounded" style={{ padding: '4px 8px', marginRight: 6 }}>
                      <input type="radio" name={`size-${dish.id}`} checked={size===s} onChange={()=> setSize(s)} /> Size {s}
                    </label>
                  ))}
                </div>
                <div>
                  <div className="label">Mức cay</div>
                  {['None','Mild','Medium','Hot'].map(s=> (
                    <label key={s} className="border rounded" style={{ padding: '4px 8px', marginRight: 6 }}>
                      <input type="radio" name={`spicy-${dish.id}`} checked={spicy===s} onChange={()=> setSpicy(s)} /> {s}
                    </label>
                  ))}
                </div>
                <div>
                  <div className="label">Tùy chọn thêm</div>
                  {[
                    { name: 'Trứng', price: 10000 },
                    { name: 'Phô mai', price: 12000 },
                    { name: 'Thịt thêm', price: 20000 },
                    { name: 'Bánh mì', price: 8000 },
                  ].map(a=> (
                    <button key={a.name} className="button sm" style={{ marginRight: 6, marginBottom: 6, background: addons.find(x=>x.name===a.name)? '#ecfdf5':'white' }} onClick={()=> toggleAddon(a)}>
                      {a.name} (+{a.price.toLocaleString()}₫)
                    </button>
                  ))}
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex gap-2 items-center">
                    <button className="button" onClick={()=> setQty(Math.max(1, qty-1))}>-</button>
                    <div style={{ width: 24, textAlign: 'center' }}>{qty}</div>
                    <button className="button" onClick={()=> setQty(qty+1)}>+</button>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="text-sm text-muted">Tạm tính</div>
                    <div className="font-medium">{(price*qty).toLocaleString()}₫</div>
                  </div>
                </div>
                <button className="button primary" onClick={()=>{ onAdd({ dish, qty, size, spicy, addons }); setOpen(false); setQty(1); setAddons([]); }}>Thêm vào giỏ</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Drawer({ title, onClose, children }){
  return (
    <div className="sidebar-overlay" onClick={(e)=>{ if(e.target.classList.contains('sidebar-overlay')) onClose(); }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50 }}>
      <div className="sidebar-panel" style={{ position: 'absolute', top: 0, right: 0, width: 420, maxWidth: '100%', height: '100%', background: 'white', boxShadow: '0 0 0 1px #e5e7eb', display: 'flex', flexDirection: 'column' }}>
        <div className="flex justify-between items-center" style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>
          <div className="font-medium">{title}</div>
          <button className="button" onClick={onClose}>Đóng</button>
        </div>
        <div style={{ padding: 16, overflow: 'auto' }}>{children}</div>
      </div>
    </div>
  );
}
