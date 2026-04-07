import "./Sidebar.css";
import { resolveAssetUrl } from "./utils/runtimePaths";

function Sidebar({ title, items, activeItemId, onItemSelect }) {
    void title;

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <strong>{`事件[${items.length}/118]`}</strong>
            </div>

            <div className="sidebar-list" role="list">
                {items.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className={`sidebar-item ${item.id === activeItemId ? "is-active" : ""}`}
                        onClick={() => onItemSelect(item.id)}
                    >
                        <span className="sidebar-item-fill" aria-hidden="true" />
                        <img
                            className="sidebar-item-arrow"
                            src={resolveAssetUrl("/arrow.svg")}
                            alt=""
                            aria-hidden="true"
                        />
                        <span className="sidebar-item-label">{item.name}</span>
                    </button>
                ))}
            </div>
        </aside>
    );
}

export default Sidebar;
