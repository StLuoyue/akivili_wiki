import { useEffect, useRef, useState } from "react";
import OccurrenceFlowchart from "./OccurrenceFlowchart";
import "./EventViewer.css";

const IMAGE_SWITCH_DURATION = 520;
const DETAIL_REVEAL_DELAY = 220;

function EventCard({ occurrence, mode, tone = "static", direction = "" }) {
  return (
    <div
      className={`event-card mode-${mode} tone-${tone} ${
        direction ? `direction-${direction}` : ""
      }`}
    >
      <figure className="event-figure">
        <img src={occurrence.image} alt={occurrence.name} />
      </figure>

      <div className="event-detail-panel">
        <OccurrenceFlowchart occurrence={occurrence} />
      </div>
    </div>
  );
}

function EventViewer({ occurrence, selectedIndex, previousIndex }) {
  const [currentOccurrence, setCurrentOccurrence] = useState(occurrence);
  const [displayMode, setDisplayMode] = useState("detail");
  const [transitionState, setTransitionState] = useState(null);
  const switchTimerRef = useRef(0);
  const revealTimerRef = useRef(0);
  const currentOccurrenceRef = useRef(occurrence);
  const displayModeRef = useRef("detail");

  useEffect(() => {
    return () => {
      window.clearTimeout(switchTimerRef.current);
      window.clearTimeout(revealTimerRef.current);
    };
  }, []);

  useEffect(() => {
    currentOccurrenceRef.current = currentOccurrence;
  }, [currentOccurrence]);

  useEffect(() => {
    displayModeRef.current = displayMode;
  }, [displayMode]);

  useEffect(() => {
    if (!occurrence) {
      return undefined;
    }

    if (!currentOccurrenceRef.current || currentOccurrenceRef.current.id === occurrence.id) {
      setCurrentOccurrence(occurrence);
      currentOccurrenceRef.current = occurrence;
      return undefined;
    }

    window.clearTimeout(switchTimerRef.current);
    window.clearTimeout(revealTimerRef.current);

    const direction =
      selectedIndex > previousIndex ? "from-bottom" : "from-top";
    const nextOccurrence = occurrence;

    setTransitionState({
      from: currentOccurrenceRef.current,
      to: nextOccurrence,
      direction,
      outgoingMode: displayModeRef.current,
      phase: "prepare",
    });

    let secondFrameId = 0;

    const frameId = window.requestAnimationFrame(() => {
      secondFrameId = window.requestAnimationFrame(() => {
        setTransitionState((previousState) => {
          if (!previousState) {
            return previousState;
          }

          return {
            ...previousState,
            phase: "animate",
          };
        });
      });
    });

    switchTimerRef.current = window.setTimeout(() => {
      currentOccurrenceRef.current = nextOccurrence;
      setCurrentOccurrence(nextOccurrence);
      setDisplayMode("focus");
      displayModeRef.current = "focus";
      setTransitionState(null);

      revealTimerRef.current = window.setTimeout(() => {
        setDisplayMode("detail");
        displayModeRef.current = "detail";
      }, DETAIL_REVEAL_DELAY);
    }, IMAGE_SWITCH_DURATION);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.cancelAnimationFrame(secondFrameId);
      window.clearTimeout(switchTimerRef.current);
      window.clearTimeout(revealTimerRef.current);
    };
  }, [occurrence, previousIndex, selectedIndex]);

  if (!currentOccurrence) {
    return <section className="event-viewer" aria-label="事件预览区域" />;
  }

  return (
    <section className="event-viewer" aria-label={`${currentOccurrence.name} 预览区域`}>
      <div className="event-stage">
        <div
          className={`event-layer event-layer-static ${
            transitionState ? "is-hidden-during-transition" : ""
          }`}
        >
          <EventCard occurrence={currentOccurrence} mode={displayMode} />
        </div>

        {transitionState ? (
          <>
            <div className={`event-layer event-layer-out phase-${transitionState.phase}`}>
              <EventCard
                occurrence={transitionState.from}
                mode={transitionState.outgoingMode}
                tone="outgoing"
              />
            </div>

            <div className={`event-layer event-layer-in phase-${transitionState.phase}`}>
              <EventCard
                occurrence={transitionState.to}
                mode="focus"
                tone="incoming"
                direction={transitionState.direction}
              />
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

export default EventViewer;
