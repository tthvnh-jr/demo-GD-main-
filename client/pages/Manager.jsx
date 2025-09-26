import { useEffect, useMemo, useState } from "react";
import AccountInfo from "../components/AccountInfo.jsx";
import SidebarLayout from "../components/SidebarLayout.jsx";

const PAY_KEY = "mossd_payments";
const DISH_KEY = "mossd_dishes";

const TABLES = ["A1","A2","A3","B1","B2","B3"];
const INITIAL_ORDERS = { A1: [{ id: "1", name: "Beef Pho", note: "ít hành" }], B2: [{ id: "2", name: "Ramen", note: "" }] };

function load(key, def){ try { const raw = localStorage.getItem(key); return raw? JSON.parse(raw): def; } catch { return def; } }

export default function Manager(){
  const [tab, setTab] = useState("report");
  const [txs, setTxs] = useState([]);
  const [items, setItems] = useState([]);
  const [accName, setAccName] = useState("");

  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [helps, setHelps] = useState(["B3"]);

  useEffect(()=>{ setTxs(load(PAY_KEY, [])); const arr = load(DISH_KEY, []); setItems(arr.map(d=> ({ id: d.id, name: d.name, plan: 0, visible: d.visible })) ); },[]);

  const totals = useMemo(()=> ({
    cash: txs.filter(t=>t.method==='cash').reduce((s,t)=>s+t.amount,0),
    momo: txs.filter(t=>t.method==='momo').reduce((s,t)=>s+t.amount,0),
    bank: txs.filter(t=>t.method==='bank').reduce((s,t)=>s+t.amount,0),
  }),[txs]);
  const grand = totals.cash + totals.momo + totals.bank;

  return (
    <div>
      <AccountInfo/>
      <SidebarLayout title="Bảng điều khiển Manager" items={[
        { key: "report", label: "Báo cáo doanh thu" },
        { key: "products", label: "Quản lý sản phẩm" },
        { key: "accounts", label: "Tài khoản (đơn giản)" },
        { key: "tables", label: "Tổng quan bàn" },
        { key: "orders", label: "Đơn theo bàn" },
      ]}>
        {/* Report */}
        <div className="card">
          <div className="card-header">Report doanh thu ngày</div>
          <div className="card-content grid">
            <div>Tiền mặt: <b>{totals.cash.toLocaleString()}₫</b></div>
            <div>MoMo: <b>{totals.momo.toLocaleString()}₫</b></div>
            <div>Ngân hàng: <b>{totals.bank.toLocaleString()}₫</b></div>
            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 8 }}>Tổng kết ca: <b>{grand.toLocaleString()}₫</b></div>
          </div>
        </div>
        {/* Products */}
        <div className="card mt-4">
          <div className="card-header">Product Management</div>
          <div className="card-content grid">
            {items.map((p,i)=> (
              <div key={p.id} className="flex justify-between items-center border rounded" style={{ padding: 12 }}>
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-sm text-muted">Kế hoạch bán trong ngày</div>
                </div>
                <div className="flex gap-2 items-center">
                  <input className="input" value={p.plan} onChange={(e)=>{
                    const v = parseInt(e.target.value||"0"); const next=[...items]; next[i] = { ...p, plan: Number.isNaN(v)?0:v }; setItems(next);
                  }} style={{ width: 80 }}/>
                  <button className="button" onClick={()=>{ const next=[...items]; next[i] = { ...p, visible: !p.visible }; setItems(next); }}>
                    {p.visible?"Đang bán":"Ẩn"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Accounts */}
        <div className="card mt-4">
          <div className="card-header">CRUD tài khoản (đơn giản)</div>
          <div className="card-content flex gap-2">
            <input className="input" placeholder="Tên tài khoản" value={accName} onChange={(e)=>setAccName(e.target.value)} />
            <button className="button" onClick={()=> setAccName("")}>Thêm (mock)</button>
          </div>
        </div>
        {/* Tables overview */}
        <div className="card mt-4">
          <div className="card-header">Tổng quan bàn</div>
          <div className="card-content grid grid-3">
            {TABLES.map((t)=>{
              const occupied = (orders[t]||[]).length>0;
              const needHelp = helps.includes(t);
              return (
                <div key={t} className="border rounded" style={{ padding: 12, textAlign: 'center', background: occupied? '#f3f4f6': 'white' }}>
                  <div className="font-medium">{t}</div>
                  <div className="text-sm text-muted">{occupied? 'Có khách':'Trống'}</div>
                  {needHelp && <div className="mt-2" style={{ color: '#d97706', fontSize: 12 }}>Cần hỗ trợ</div>}
                </div>
              );
            })}
          </div>
        </div>
        {/* Orders per table with CRUD */}
        <div className="card mt-4">
          <div className="card-header">Đơn theo bàn</div>
          <div className="card-content grid">
            {TABLES.map((table)=>{
              const list = orders[table] || [];
              return (
                <div key={table} className="border rounded" style={{ padding: 12 }}>
                  <div className="font-medium">Bàn {table}</div>
                  <OrderEditor
                    list={list}
                    onChange={(next)=> setOrders(o=> ({ ...o, [table]: next }))}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </SidebarLayout>
    </div>
  );
}

function OrderEditor({ list, onChange }){
  const [name, setName] = useState("");
  const [note, setNote] = useState("");

  function add(){
    const nm = name.trim();
    if(!nm) return;
    const next = [...list, { id: crypto.randomUUID(), name: nm, note: note.trim() }];
    onChange(next);
    setName("");
    setNote("");
  }
  function update(idx, patch){
    const next = list.map((it,i)=> i===idx? { ...it, ...patch }: it);
    onChange(next);
  }
  function remove(idx){
    const next = list.filter((_,i)=> i!==idx);
    onChange(next);
  }

  return (
    <div className="grid" style={{ gap: 8 }}>
      <div className="flex items-center gap-2">
        <input className="input" placeholder="Tên món" value={name} onChange={(e)=>setName(e.target.value)} />
        <input className="input" placeholder="Ghi chú" value={note} onChange={(e)=>setNote(e.target.value)} />
        <button className="button primary" onClick={add}>Thêm</button>
      </div>
      {list.map((d,i)=> (
        <div key={d.id} className="flex items-center gap-2 border rounded" style={{ padding: 8 }}>
          <input className="input" value={d.name} onChange={(e)=> update(i,{ name: e.target.value })} />
          <input className="input" value={d.note||""} onChange={(e)=> update(i,{ note: e.target.value })} />
          <button className="button" onClick={()=> remove(i)}>Xóa</button>
        </div>
      ))}
    </div>
  );
}
