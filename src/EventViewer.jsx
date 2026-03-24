import { useEffect, useRef, useState } from "react";
import "./EventViewer.css";

const ANIMATION_DURATION = 420;

function EventViewer({ event, selectedIndex, previousIndex }) {
    const [currentEvent, setCurrentEvent] = useState(event);
    const [transitionState, setTransitionState] = useState(null);
    const animationTimerRef = useRef(0);

    useEffect(() => {
        return () => {
            window.clearTimeout(animationTimerRef.current);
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

        window.clearTimeout(animationTimerRef.current);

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
                setTransitionState((prevState) => {
                    if (!prevState) {
                        return prevState;
                    }

                    return {
                        ...prevState,
                        phase: "slide",
                    };
                });
            });
        });

        animationTimerRef.current = window.setTimeout(() => {
            setCurrentEvent(event);
            setTransitionState(null);
        }, ANIMATION_DURATION);

        return () => {
            window.cancelAnimationFrame(frameId);
            window.cancelAnimationFrame(secondFrameId);
            window.clearTimeout(animationTimerRef.current);
        };
    }, [currentEvent, event, previousIndex, selectedIndex]);

    if (!currentEvent) {
        return null;
    }

    const renderedEvent = transitionState?.to ?? currentEvent;

    return (
        <section className="event-viewer" aria-label={`${renderedEvent.name} 图片展示`}>
            <div className="event-stage">
                {transitionState ? (
                    <div className="event-slider">
                        <div
                            className={`event-track ${transitionState.direction} phase-${transitionState.phase}`}
                        >
                            {transitionState.direction === "from-top" ? (
                                <>
                                    <div className="event-slide">
                                        <img
                                            src={transitionState.to.image}
                                            alt={transitionState.to.name}
                                        />
                                    </div>
                                    <div className="event-slide-gap" aria-hidden="true" />
                                    <div className="event-slide">
                                        <img
                                            src={transitionState.from.image}
                                            alt={transitionState.from.name}
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="event-slide">
                                        <img
                                            src={transitionState.from.image}
                                            alt={transitionState.from.name}
                                        />
                                    </div>
                                    <div className="event-slide-gap" aria-hidden="true" />
                                    <div className="event-slide">
                                        <img
                                            src={transitionState.to.image}
                                            alt={transitionState.to.name}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="event-slider is-static">
                        <div className="event-slide event-slide-single">
                            <img src={currentEvent.image} alt={currentEvent.name} />
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

export default EventViewer;
