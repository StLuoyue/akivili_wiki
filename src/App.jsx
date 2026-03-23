import { useState } from "react";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";
import { modules } from "./modules";
import "./App.css";

function App() {
  const [activeModuleId, setActiveModuleId] = useState(modules[0].id);
  const activeModule =
    modules.find((module) => module.id === activeModuleId) ?? modules[0];

  return (
    <div className="app-shell">
      <Topbar
        modules={modules}
        activeModuleId={activeModule.id}
        onModuleChange={setActiveModuleId}
      />

      <main className="app-content">
        <Sidebar items={activeModule.items} />
      </main>
    </div>
  );
}

export default App;
