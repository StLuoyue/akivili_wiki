import { useEffect, useRef, useState } from "react";
import "./EventViewer.css";

const IMAGE_SWITCH_DURATION = 520;
const DETAIL_REVEAL_DELAY = 220;

function EventCard({ event, mode, tone = "static", direction = "" }) {
    return (
        <div
            className={`event-card mode-${mode} tone-${tone} ${direction ? `direction-${direction}` : ""
                }`}
        >
            <figure className="event-figure">
                <img src={event.image} alt={event.name} />
            </figure>

            <div className="event-content">
                <span className="event-content-kicker">事件详情</span>
                <h1>{event.name}</h1>
                <p>{event.content}</p>
            </div>
        </div>
    );
}

function EventViewer({ event, selectedIndex, previousIndex }) {
    const [currentEvent, setCurrentEvent] = useState(event);
    const [displayMode, setDisplayMode] = useState("detail");
    const [transitionState, setTransitionState] = useState(null);
    const switchTimerRef = useRef(0);
    const revealTimerRef = useRef(0);
    const currentEventRef = useRef(event);
    const displayModeRef = useRef("detail");

    useEffect(() => {
        return () => {
            window.clearTimeout(switchTimerRef.current);
            window.clearTimeout(revealTimerRef.current);
        };
    }, []);

    useEffect(() => {
        currentEventRef.current = currentEvent;
    }, [currentEvent]);

    useEffect(() => {
        displayModeRef.current = displayMode;
    }, [displayMode]);

    useEffect(() => {
        if (!event) {
            return undefined;
        }

        if (!currentEventRef.current || currentEventRef.current.id === event.id) {
            setCurrentEvent(event);
            currentEventRef.current = event;
            return undefined;
        }

        window.clearTimeout(switchTimerRef.current);
        window.clearTimeout(revealTimerRef.current);

        const direction =
            selectedIndex > previousIndex ? "from-bottom" : "from-top";

        setTransitionState({
            from: currentEventRef.current,
            to: event,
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
            currentEventRef.current = event;
            setCurrentEvent(event);
            setTransitionState(null);
            setDisplayMode("focus");
            displayModeRef.current = "focus";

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
    }, [event, previousIndex, selectedIndex]);

    if (!currentEvent) {
        return null;
    }

    return (
        <section className="event-viewer" aria-label="事件预览区域">
            <div className="event-stage">
                {transitionState ? (
                    <>
                        <div
                            className={`event-layer event-layer-out phase-${transitionState.phase}`}
                        >
                            <EventCard
                                event={transitionState.from}
                                mode={transitionState.outgoingMode}
                                tone="outgoing"
                            />
                        </div>

                        <div
                            className={`event-layer event-layer-in phase-${transitionState.phase}`}
                        >
                            <EventCard
                                event={transitionState.to}
                                mode="focus"
                                tone="incoming"
                                direction={transitionState.direction}
                            />
                        </div>
                    </>
                ) : (
                    <div className="event-layer event-layer-static">
                        <EventCard event={currentEvent} mode={displayMode} />
                    </div>
                )}
            </div>
        </section>
    );
}

export default EventViewer;
