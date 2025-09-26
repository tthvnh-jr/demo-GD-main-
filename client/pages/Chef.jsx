import { useState } from "react";
import AccountInfo from "../components/AccountInfo.jsx";
import SidebarLayout from "../components/SidebarLayout.jsx";

const INITIAL = [
  { id: "1", table: "A1", name: "Beef Pho", note: "ít hành", status: "ordered" },
  { id: "2", table: "B3", name: "Ramen", note: "spicy", status: "ordered" },
];

export default function Chef(){
  const [tab, setTab] = useState("queue");
  const [list, setList] = useState(INITIAL);
  return (
    <div>
      <AccountInfo/>
      <SidebarLayout title="Bảng điều khiển Chef" items={[{ key: "queue", label: "Hàng chờ" }] }>
        <div className="card">
          <div className="card-header">Hàng chờ món</div>
          <div className="card-content grid">
            {list.map((it,i)=> (
              <div key={it.id} className="flex justify-between items-center border rounded" style={{ padding: 12 }}>
                <div>
                  <div className="font-medium">Bàn {it.table} — {it.name}</div>
                  {it.note && <div className="text-sm text-muted">Ghi chú: {it.note}</div>}
                </div>
                <div className="flex gap-2">
                  {it.status !== 'ordered' && (
                    <button className="button" onClick={()=>{ const copy=[...list]; copy[i]={...it, status: 'ordered'}; setList(copy); }}>Đợi</button>
                  )}
                  {it.status !== 'cooking' && (
                    <button className="button" onClick={()=>{ const copy=[...list]; copy[i]={...it, status: 'cooking'}; setList(copy); }}>Nấu</button>
                  )}
                  {it.status !== 'done' && (
                    <button className="button primary" onClick={()=>{ const copy=[...list]; copy[i]={...it, status: 'done'}; setList(copy); }}>Xong</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </SidebarLayout>
    </div>
  );
}
