import { useState } from "react";
import AccountInfo from "../components/AccountInfo.jsx";
import SidebarLayout from "../components/SidebarLayout.jsx";

const TABLES = ["A1","A2","A3","B1","B2","B3"];
const INITIAL = { A1: [{ id: "1", name: "Beef Pho", note: "ít hành", status: "cooking" }], B2: [{ id: "2", name: "Ramen", note: "", status: "cooking" }] };

export default function Staff(){
  const [tab, setTab] = useState("tables");
  const [orders, setOrders] = useState(INITIAL);
  const [helps, setHelps] = useState(["B3"]);
  return (
    <div>
      <AccountInfo/>
      <div className="container" style={{ padding: '12px 16px' }}>
        <a href="/menu" className="button">Xem menu (trang chủ cũ)</a>
      </div>
      <SidebarLayout title="Bảng điều khiển Staff" items={[{ key: "tables", label: "Tổng quan bàn" }, { key: "orders", label: "Đơn theo bàn" }] }>
        <div className="card">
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
        <div className="card mt-4">
          <div className="card-header">Đơn theo bàn</div>
          <div className="card-content grid">
            {Object.entries(orders).map(([table, list])=> (
              <div key={table} className="border rounded" style={{ padding: 12 }}>
                <div className="font-medium">Bàn {table}</div>
                {list.map((d,i)=> (
                  <div key={d.id} className="flex justify-between items-center" style={{ padding: '8px 0' }}>
                    <div>
                      <div>{d.name}</div>
                      {d.note && <div className="text-sm text-muted">Ghi chú: {d.note}</div>}
                    </div>
                    <button className="button primary" onClick={()=>{ const copy={...orders}; copy[table][i] = { ...d, status: 'served' }; setOrders(copy); }}>Đã lên món</button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </SidebarLayout>
    </div>
  );
}
