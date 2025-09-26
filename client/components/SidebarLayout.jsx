import { useState } from "react";

export default function SidebarLayout({ title, items, children }){
  const [active, setActive] = useState(items?.[0]?.key || "");
  const Active = children?.[active];
  return (
    <div className="container" style={{ padding: "32px 16px" }}>
      {title && <h1 className="font-bold" style={{ fontSize: 24, marginBottom: 16 }}>{title}</h1>}
      <div className="sidebar-layout">
        <aside className="sidebar">
          <nav>
            {items.map(it=> (
              <button key={it.key} className={active===it.key?"active":undefined} onClick={()=> setActive(it.key)}>{it.label}</button>
            ))}
          </nav>
        </aside>
        <section>
          {typeof children === 'object' && Active ? Active : children}
        </section>
      </div>
    </div>
  );
}
