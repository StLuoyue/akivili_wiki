import { useEffect, useRef, useState } from "react";
import "./EventViewer.css";

const ANIMATION_DURATION = 520;

function EventViewer({ event, selectedIndex, previousIndex }) {
  const [currentEvent, setCurrentEvent] = useState(event);
  const [transitionState, setTransitionState] = useState(null);
  const timerRef = useRef(0);

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!event) {
      return undefined;
    }

    if (!currentEvent || currentEvent.id === event.id) {
      setCurrentEvent(event);
      return undefined;
    }

    window.clearTimeout(timerRef.current);

    const direction =
      selectedIndex > previousIndex ? "from-bottom" : "from-top";

    setTransitionState({
      from: currentEvent,
      to: event,
      direction,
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

    timerRef.current = window.setTimeout(() => {
      setCurrentEvent(event);
      setTransitionState(null);
    }, ANIMATION_DURATION);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.cancelAnimationFrame(secondFrameId);
      window.clearTimeout(timerRef.current);
    };
  }, [currentEvent, event, previousIndex, selectedIndex]);

  if (!currentEvent) {
    return null;
  }

  return (
    <section className="event-viewer" aria-label="事件预览区域">
      <div className="event-stage">
        {transitionState ? (
          <>
            <div className={`event-layer event-layer-out phase-${transitionState.phase}`}>
              <figure className="event-figure">
                <img
                  src={transitionState.from.image}
                  alt={transitionState.from.name}
                />
              </figure>
            </div>

            <div
              className={`event-layer event-layer-in ${transitionState.direction} phase-${transitionState.phase}`}
            >
              <figure className="event-figure">
                <img
                  src={transitionState.to.image}
                  alt={transitionState.to.name}
                />
              </figure>
            </div>
          </>
        ) : (
          <div className="event-layer event-layer-static">
            <figure className="event-figure">
              <img src={currentEvent.image} alt={currentEvent.name} />
            </figure>
          </div>
        )}
      </div>
    </section>
  );
}

export default EventViewer;
