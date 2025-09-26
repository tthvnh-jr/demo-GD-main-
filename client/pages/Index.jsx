import { useEffect, useState } from "react";
import { setUser } from "../components/AccountInfo.jsx";

export default function Index(){
  const [serverMsg, setServerMsg] = useState("");
  useEffect(()=>{ setServerMsg("Hello from local app"); },[]);

  const roles = [
    { key: "Admin", href: "/admin", desc: "Quản trị hệ thống iPos logic" },
    { key: "Manager", href: "/manager", desc: "Báo cáo doanh thu, quản lý sản phẩm" },
    { key: "Chef", href: "/chef", desc: "Hàng chờ món, cập nhật trạng thái" },
    { key: "Staff", href: "/staff", desc: "Phục vụ, quản lý bàn và order" },
  ];

  return (
    <div>
      <section style={{ borderBottom: "1px solid #e5e7eb", background: "#f8fafc" }}>
        <div className="container" style={{ padding: "48px 0", textAlign: "center" }}>
          <h1 className="font-bold" style={{ fontSize: 32 }}>Trang chủ — Nhân sự nhà hàng</h1>
          <p className="text-muted" style={{ marginTop: 8 }}>Chọn vai trò để đăng nhập và làm việc. {serverMsg}</p>
        </div>
      </section>

      <section className="container" style={{ padding: "32px 0" }}>
        <div className="grid grid-4">
          {roles.map((r)=> (
            <div key={r.key} className="card">
              <div className="card-content">
                <div className="font-medium">{r.key}</div>
                <div className="text-sm text-muted" style={{ marginTop: 8 }}>{r.desc}</div>
                <RoleLogin role={r.key} href={r.href} />
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <a href="/menu">Xem trang giới thiệu quán (Menu)</a>
        </div>
      </section>
    </div>
  );
}

function RoleLogin({ role, href }){
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pass, setPass] = useState("");
  return (
    <div className="mt-4">
      {!open ? (
        <button className="button primary" onClick={()=> setOpen(true)}>Đăng nhập</button>
      ) : (
        <div className="grid" style={{ gap: 8 }}>
          <div>
            <label className="label">Tài khoản</label>
            <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="Tên hoặc email"/>
          </div>
          <div>
            <label className="label">Mật khẩu</label>
            <input className="input" type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••"/>
          </div>
          <div className="flex gap-2">
            <button className="button primary" onClick={()=>{
              if(name.trim().length<2||pass.trim().length<4) return;
              setUser({ name: name.trim(), role });
              location.href = href;
            }}>Đăng nhập</button>
            <button className="button" onClick={()=> setOpen(false)}>Hủy</button>
          </div>
        </div>
      )}
    </div>
  );
}
