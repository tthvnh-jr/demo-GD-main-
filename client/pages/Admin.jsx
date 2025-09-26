import { useEffect, useMemo, useState } from "react";
import AccountInfo from "../components/AccountInfo.jsx";
import SidebarLayout from "../components/SidebarLayout.jsx";

const ACC_KEY = "mossd_accounts";
const DISH_KEY = "mossd_dishes";
const PAY_KEY = "mossd_payments";
const ORD_KEY = "mossd_orders";

function load(key, def){ try { const raw = localStorage.getItem(key); return raw? JSON.parse(raw): def; } catch { return def; } }
function save(key, val){ localStorage.setItem(key, JSON.stringify(val)); }

export default function Admin(){
  const [tab, setTab] = useState("dashboard");

  // accounts
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Staff");

  // dishes
  const [dishes, setDishes] = useState([]);
  const [dishName, setDishName] = useState("");
  const [dishPrice, setDishPrice] = useState(0);
  const [dishEditing, setDishEditing] = useState(null);

  const pays = useMemo(()=> load(PAY_KEY, []), []);
  const orders = useMemo(()=> load(ORD_KEY, []), []);

  useEffect(()=>{ setList(load(ACC_KEY, [])); setDishes(load(DISH_KEY, [])); },[]);

  const upsertAcc = () => {
    if(!name.trim()) return;
    if(editing){
      const next = list.map(a=> a.id===editing.id? { ...a, name, role}: a);
      setList(next); save(ACC_KEY, next); setEditing(null); setName("");
    } else {
      const next = [...list, { id: crypto.randomUUID(), name: name.trim(), role }];
      setList(next); save(ACC_KEY, next); setName(""); setRole("Staff");
    }
  };
  const removeAcc = (id) => { const next = list.filter(a=>a.id!==id); setList(next); save(ACC_KEY, next); };

  const upsertDish = () => {
    if(!dishName.trim() || dishPrice<=0) return;
    if(dishEditing){
      const next = dishes.map(d=> d.id===dishEditing.id? { ...d, name: dishName.trim(), price: dishPrice }: d);
      setDishes(next); save(DISH_KEY, next); setDishEditing(null); setDishName(""); setDishPrice(0);
    } else {
      const next = [...dishes, { id: crypto.randomUUID(), name: dishName.trim(), price: dishPrice, visible: true }];
      setDishes(next); save(DISH_KEY, next); setDishName(""); setDishPrice(0);
    }
  };
  const removeDish = (id) => { const next = dishes.filter(d=>d.id!==id); setDishes(next); save(DISH_KEY, next); };

  const revBy = (fmt) => {
    const map = new Map();
    for(const p of pays){ const k = fmt(new Date(p.createdAt)); map.set(k, (map.get(k)||0) + p.amount); }
    return Array.from(map.entries()).sort((a,b)=> a[0].localeCompare(b[0]));
  };
  const byDay = revBy(d=> d.toISOString().slice(0,10));
  const byMonth = revBy(d=> `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`);
  const byYear = revBy(d=> `${d.getFullYear()}`);

  const topDishes = useMemo(()=>{
    const m = new Map(); for(const o of orders){ m.set(o.dishId, (m.get(o.dishId)||0) + o.qty); }
    return Array.from(m.entries()).sort((a,b)=> b[1]-a[1]).slice(0,5);
  },[orders]);

  const exportCSV = () => {
    const rows = ["id,amount,method,createdAt", ...pays.map(p=> `${p.id},${p.amount},${p.method},${p.createdAt}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href=url; a.download=`invoices_${Date.now()}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const pages = {
    dashboard: (
      <div className="grid grid-2">
        <div className="card"><div className="card-header">Top món được gọi</div><div className="card-content">
          {topDishes.length===0 && <div className="text-muted">Chưa có dữ liệu</div>}
          {topDishes.map(([id, qty])=> (
            <div key={id} className="flex justify-between" style={{ padding: "8px 0", borderBottom: "1px solid #e5e7eb" }}>
              <span>{(dishes.find(d=>d.id===id)?.name)||id}</span><b>× {qty}</b>
            </div>
          ))}
        </div></div>
        <div className="card"><div className="card-header">Doanh thu theo ngày/tháng/năm</div><div className="card-content grid">
          <section>
            <div className="font-medium">Theo ngày</div>
            {byDay.map(([k,v])=> (<div key={k} className="flex justify-between" style={{ borderBottom: "1px solid #e5e7eb", padding: "4px 0" }}><span>{k}</span><b>{v.toLocaleString()}₫</b></div>))}
          </section>
          <section>
            <div className="font-medium">Theo tháng</div>
            {byMonth.map(([k,v])=> (<div key={k} className="flex justify-between" style={{ borderBottom: "1px solid #e5e7eb", padding: "4px 0" }}><span>{k}</span><b>{v.toLocaleString()}₫</b></div>))}
          </section>
          <section>
            <div className="font-medium">Theo năm</div>
            {byYear.map(([k,v])=> (<div key={k} className="flex justify-between" style={{ borderBottom: "1px solid #e5e7eb", padding: "4px 0" }}><span>{k}</span><b>{v.toLocaleString()}₫</b></div>))}
          </section>
        </div></div>
      </div>
    ),
    accounts: (
      <div className="card">
        <div className="card-header">Quản lý tài khoản (Admin)</div>
        <div className="card-content grid">
          <div className="flex gap-2 wrap items-end">
            <div>
              <label className="label">Tên tài khoản</label>
              <input className="input" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Tên" />
            </div>
            <div>
              <label className="label">Quyền</label>
              <select className="select" value={role} onChange={(e)=> setRole(e.target.value)}>
                {(["Admin","Manager","Chef","Staff"]).map(r=> <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button className="button primary" onClick={upsertAcc}>{editing? "Cập nhật" : "Thêm"}</button>
            {editing && <button className="button" onClick={()=>{setEditing(null); setName("");}}>Hủy</button>}
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead><tr><th>Tên</th><th>Quyền</th><th style={{ width: 160 }}>Thao tác</th></tr></thead>
              <tbody>
                {list.map(a=> (
                  <tr key={a.id}>
                    <td>{a.name}</td>
                    <td>{a.role}</td>
                    <td className="flex gap-2">
                      <button className="button" onClick={()=>{setEditing(a); setName(a.name); setRole(a.role);}}>Sửa</button>
                      <button className="button warn" onClick={()=>removeAcc(a.id)}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    ),
    dishes: (
      <div className="card">
        <div className="card-header">Quản lý món ăn</div>
        <div className="card-content grid">
          <div className="flex gap-2 wrap items-end">
            <div>
              <label className="label">Tên món</label>
              <input className="input" value={dishName} onChange={(e)=>setDishName(e.target.value)} placeholder="Tên món" />
            </div>
            <div>
              <label className="label">Giá (VND)</label>
              <input className="input" type="number" value={dishPrice} onChange={(e)=> setDishPrice(parseInt(e.target.value||"0"))} placeholder="0" style={{ width: 120 }} />
            </div>
            <button className="button primary" onClick={upsertDish}>{dishEditing? "Cập nhật" : "Thêm"}</button>
            {dishEditing && <button className="button" onClick={()=>{setDishEditing(null); setDishName(""); setDishPrice(0);}}>Hủy</button>}
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead><tr><th>Tên</th><th>Giá</th><th>Trạng thái</th><th style={{ width: 220 }}>Thao tác</th></tr></thead>
              <tbody>
                {dishes.map(d=> (
                  <tr key={d.id}>
                    <td>{d.name}</td>
                    <td>{d.price.toLocaleString()}₫</td>
                    <td>{d.visible? 'Đang bán' : 'Ẩn'}</td>
                    <td className="flex gap-2">
                      <button className="button" onClick={()=>{setDishEditing(d); setDishName(d.name); setDishPrice(d.price);}}>Sửa</button>
                      <button className="button" onClick={()=>{ const next=dishes.map(x=> x.id===d.id? {...x, visible: !x.visible}: x); setDishes(next); save(DISH_KEY, next); }}>{d.visible? 'Ẩn' : 'Hiện'}</button>
                      <button className="button warn" onClick={()=>removeDish(d.id)}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    ),
    invoices: (
      <div className="card">
        <div className="card-header flex justify-between items-center">
          <div>Hoá đơn & Doanh thu</div>
          <button className="button" onClick={exportCSV}>Xuất CSV</button>
        </div>
        <div className="card-content grid">
          <div className="font-medium">Tổng số hoá đơn: {pays.length}</div>
          <div className="grid">
            {pays.map((p)=> (
              <div key={p.id} className="flex justify-between" style={{ borderBottom: "1px solid #e5e7eb", padding: "8px 0" }}>
                <span>{new Date(p.createdAt).toLocaleString()} • {String(p.method).toUpperCase()}</span>
                <b>{p.amount.toLocaleString()}₫</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  };

  return (
    <div>
      <AccountInfo/>
      <SidebarLayout title="Bảng điều khiển Admin" items={[
        { key: "dashboard", label: "Dashboard" },
        { key: "accounts", label: "Quản lý tài khoản" },
        { key: "dishes", label: "Quản lý món ăn" },
        { key: "invoices", label: "Hoá đơn & Doanh thu" },
      ]}>
        {{ [tab]: pages[tab] }[tab] || pages.dashboard }
      </SidebarLayout>
    </div>
  );
}
