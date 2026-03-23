import { useState } from "react";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";
import EventViewer from "./EventViewer";
import { events } from "./data/events";
import { modules } from "./modules";
import "./App.css";

function App() {
  const [activeModuleId, setActiveModuleId] = useState(modules[0].id);
  const [selectedEventId, setSelectedEventId] = useState(events[0].id);
  const [previousEventIndex, setPreviousEventIndex] = useState(0);
  const activeModule =
    modules.find((module) => module.id === activeModuleId) ?? modules[0];
  const matchedEventIndex = events.findIndex((event) => event.id === selectedEventId);
  const selectedEventIndex = matchedEventIndex >= 0 ? matchedEventIndex : 0;
  const selectedEvent = events[selectedEventIndex] ?? events[0];

  const handleEventSelect = (eventId) => {
    const nextIndex = events.findIndex((event) => event.id === eventId);

    if (nextIndex === -1 || nextIndex === selectedEventIndex) {
      return;
    }

    setPreviousEventIndex(selectedEventIndex);
    setSelectedEventId(eventId);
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
          items={events}
          activeItemId={selectedEvent.id}
          onItemSelect={handleEventSelect}
        />
        <EventViewer
          event={selectedEvent}
          selectedIndex={selectedEventIndex}
          previousIndex={previousEventIndex}
        />
      </main>
    </div>
  );
}

export default App;
