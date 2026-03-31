import { useState } from "react";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";
import EventViewer from "./EventViewer";
import { occurrences } from "./data/occurrences";
import { modules } from "./modules";
import "./App.css";

function App() {
  const [activeModuleId, setActiveModuleId] = useState(modules[0].id);
  const [selectedOccurrenceId, setSelectedOccurrenceId] = useState(
    occurrences[0]?.id ?? "",
  );
  const [previousOccurrenceIndex, setPreviousOccurrenceIndex] = useState(0);
  const activeModule =
    modules.find((module) => module.id === activeModuleId) ?? modules[0];
  const matchedOccurrenceIndex = occurrences.findIndex(
    (occurrence) => occurrence.id === selectedOccurrenceId,
  );
  const selectedOccurrenceIndex =
    matchedOccurrenceIndex >= 0 ? matchedOccurrenceIndex : 0;
  const selectedOccurrence =
    occurrences[selectedOccurrenceIndex] ?? occurrences[0] ?? null;

  const handleOccurrenceSelect = (occurrenceId) => {
    const nextIndex = occurrences.findIndex(
      (occurrence) => occurrence.id === occurrenceId,
    );

    if (nextIndex === -1 || occurrenceId === selectedOccurrence?.id) {
      return;
    }

    setPreviousOccurrenceIndex(selectedOccurrenceIndex);
    setSelectedOccurrenceId(occurrenceId);
  };

  return (
    <div className="app-shell">
      <Topbar
        modules={modules}
        activeModuleId={activeModule.id}
        onModuleChange={setActiveModuleId}
      />

      <main className="app-content">
        <Sidebar
          title="事件列表"
          items={occurrences}
          activeItemId={selectedOccurrence?.id}
          onItemSelect={handleOccurrenceSelect}
        />
        <EventViewer
          occurrence={selectedOccurrence}
          selectedIndex={selectedOccurrenceIndex}
          previousIndex={previousOccurrenceIndex}
        />
      </main>
    </div>
  );
}

export default App;
