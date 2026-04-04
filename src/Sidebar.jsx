import "./Sidebar.css";

function Sidebar({ title, items, activeItemId, onItemSelect }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-kicker">{title}</span>
        <strong>{items.length} 个事件</strong>
      </div>

      <div className="sidebar-list" role="list">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`sidebar-item ${item.id === activeItemId ? "is-active" : ""}`}
            onClick={() => onItemSelect(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
    </aside>
  );
}

export default Sidebar;
