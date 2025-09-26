const KEY = "mossd_user";
export function getUser(){ try { const raw = localStorage.getItem(KEY); return raw? JSON.parse(raw): null; } catch { return null; } }
export function setUser(u){ localStorage.setItem(KEY, JSON.stringify(u)); }
export function clearUser(){ localStorage.removeItem(KEY); }

export default function AccountInfo(){
  const u = getUser();
  if(!u) return null;
  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="card-content flex justify-between items-center">
        <div>
          <div className="font-medium">Xin chào {u.name}</div>
          <div className="text-sm text-muted">Vai trò: {u.role}</div>
        </div>
        <button className="button" onClick={()=>{ clearUser(); location.href = "/"; }}>Logout</button>
      </div>
    </div>
  );
}
