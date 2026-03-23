import { useEffect, useRef, useState } from "react";
import "./EventViewer.css";

function EventViewer({ event, selectedIndex, previousIndex }) {
  const [displayEvent, setDisplayEvent] = useState(event);
  const [phase, setPhase] = useState("detail");
  const [direction, setDirection] = useState("same");
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (!event) {
      return undefined;
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      setDisplayEvent(event);
      setDirection("same");
      setPhase("detail");
      return undefined;
    }

    const nextDirection =
      selectedIndex > previousIndex
        ? "down"
        : selectedIndex < previousIndex
          ? "up"
          : "same";

    setDisplayEvent(event);
    setDirection(nextDirection);
    setPhase("prepare");

    let secondFrameId = 0;

    const frameId = window.requestAnimationFrame(() => {
      secondFrameId = window.requestAnimationFrame(() => {
        setPhase("vertical");
      });
    });

    const revealTimer = window.setTimeout(() => {
      setPhase("detail");
    }, 360);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.cancelAnimationFrame(secondFrameId);
      window.clearTimeout(revealTimer);
    };
  }, [event, previousIndex, selectedIndex]);

  if (!displayEvent) {
    return null;
  }

  return (
    <section className="event-viewer">
      <div className={`event-presentation is-${phase} move-${direction}`}>
        <div className="event-media">
          <img src={displayEvent.image} alt={displayEvent.name} />
        </div>

        <div className="event-copy">
          <span className="event-copy-kicker">事件详情</span>
          <h1>{displayEvent.name}</h1>
          <p>{displayEvent.content}</p>
        </div>
      </div>
    </section>
  );
}

export default EventViewer;
