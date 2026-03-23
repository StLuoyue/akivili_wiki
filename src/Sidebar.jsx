import { useEffect, useState } from "react";
import "./Sidebar.css";

function Sidebar({ items }) {
  const [currentItemId, setCurrentItemId] = useState(items[0]?.id ?? null);

  useEffect(() => {
    setCurrentItemId(items[0]?.id ?? null);
  }, [items]);

  return (
    <aside className="sidebar">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`sidebar-item ${item.id === currentItemId ? "is-active" : ""}`}
          onClick={() => setCurrentItemId(item.id)}
        >
          {item.name}
        </button>
      ))}
    </aside>
  );
}

export default Sidebar;
