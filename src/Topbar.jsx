import "./Topbar.css";
import { resolveAssetUrl } from "./utils/runtimePaths";

function Topbar({ modules, activeModuleId, onModuleChange }) {
  const activeModule =
    modules.find((module) => module.id === activeModuleId) ?? modules[0];

  return (
    <header className="topbar">
      <nav className="topbar-nav" aria-label="模块导航">
        {modules.map((module) => {
          const isActive = module.id === activeModule.id;

          return (
            <button
              key={module.id}
              type="button"
              className={`topbar-nav-item ${isActive ? "is-active" : ""}`}
              onClick={() => onModuleChange(module.id)}
              aria-pressed={isActive}
              aria-label={module.label}
            >
              <span className="topbar-nav-orbit" aria-hidden="true" />
              <img
                className="topbar-nav-icon"
                src={resolveAssetUrl("/occ_moduls.svg")}
                alt=""
                aria-hidden="true"
              />
            </button>
          );
        })}
      </nav>
    </header>
  );
}

export default Topbar;
