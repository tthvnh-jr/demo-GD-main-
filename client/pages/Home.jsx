import { useEffect, useState } from "react";

export default function Home(){
  const [best, setBest] = useState([]);
  const [deals, setDeals] = useState([]);
  const [sale, setSale] = useState([]);

  useEffect(()=>{
    // Giả lập gọi API: dùng /api/demo để đảm bảo có gọi mạng
    fetch('/api/demo').then(()=>{
      setBest([
        { id: 'b1', name: 'Beef Pho', desc: 'Best seller', img: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop' },
        { id: 'b2', name: 'Grilled Chicken', desc: 'Top pick', img: 'https://images.unsplash.com/photo-1604908554007-59a3c49d5d9b?q=80&w=800&auto=format&fit=crop' },
        { id: 'b3', name: 'Vegan Salad', desc: 'Fresh & healthy', img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=800&auto=format&fit=crop' },
      ]);
      setDeals([
        { id: 'd1', name: 'Combo Lunch', desc: 'Giảm 15%' },
        { id: 'd2', name: 'Happy Hour', desc: 'Mua 1 tặng 1' },
      ]);
      setSale([
        { id: 's1', name: 'Salmon Bowl', desc: 'Sale of the month' },
        { id: 's2', name: 'Spicy Ramen', desc: 'Ưu đãi đặc biệt' },
      ]);
    }).catch(()=>{});
  },[]);

  return (
    <div>
      <section style={{ borderBottom: '1px solid #e5e7eb', background: '#f8fafc' }}>
        <div className="container" style={{ padding: '40px 0' }}>
          <div className="border rounded" style={{ overflow: 'hidden' }}>
            <img alt="banner" src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1600&auto=format&fit=crop" style={{ display: 'block', width: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: '24px 0' }}>
        <h2 className="font-medium">Best sellers</h2>
        <div className="grid grid-3 mt-3">
          {best.map(it=> (
            <div key={it.id} className="card">
              {it.img && <img src={it.img} alt={it.name} />}
              <div className="card-content">
                <div className="font-medium">{it.name}</div>
                <div className="text-sm text-muted">{it.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <h2 className="font-medium mt-6">Good deals</h2>
        <div className="grid grid-2 mt-3">
          {deals.map(it=> (
            <div key={it.id} className="card">
              <div className="card-content">
                <div className="font-medium">{it.name}</div>
                <div className="text-sm text-muted">{it.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <h2 className="font-medium mt-6">Sale of the month</h2>
        <div className="grid grid-2 mt-3">
          {sale.map(it=> (
            <div key={it.id} className="card">
              <div className="card-content">
                <div className="font-medium">{it.name}</div>
                <div className="text-sm text-muted">{it.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


