import { useEffect, useLayoutEffect, useRef, useState } from "react";
import OccurrenceFlowchart from "./OccurrenceFlowchart";
import "./EventViewer.css";

const IMAGE_SWITCH_DURATION = 520;
const DETAIL_REVEAL_DELAY = 220;
const DETAIL_MOVE_DURATION = 460;

function EventCard({
    occurrence,
    mode,
    tone = "static",
    direction = "",
    shouldResetScroll = true,
    initialScrollState = null,
    onScrollStateChange,
}) {
    const detailPanelRef = useRef(null);
    const initialScrollStateRef = useRef(initialScrollState);

    useEffect(() => {
        initialScrollStateRef.current = initialScrollState;
    }, [initialScrollState]);

    useLayoutEffect(() => {
        if (!shouldResetScroll || !detailPanelRef.current) {
            if (!detailPanelRef.current || !initialScrollStateRef.current) {
                return;
            }

            detailPanelRef.current.scrollTop =
                initialScrollStateRef.current.panelTop ?? 0;
            detailPanelRef.current.scrollLeft =
                initialScrollStateRef.current.panelLeft ?? 0;
            return;
        }

        detailPanelRef.current.scrollTop = 0;
        detailPanelRef.current.scrollLeft = 0;
    }, [occurrence.id, mode, shouldResetScroll]);

    useEffect(() => {
        if (!detailPanelRef.current || !onScrollStateChange) {
            return undefined;
        }

        const handleScroll = () => {
            onScrollStateChange((previousState) => ({
                ...previousState,
                panelTop: detailPanelRef.current?.scrollTop ?? 0,
                panelLeft: detailPanelRef.current?.scrollLeft ?? 0,
            }));
        };

        const element = detailPanelRef.current;
        element.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            element.removeEventListener("scroll", handleScroll);
        };
    }, [onScrollStateChange]);

    return (
        <div
            className={`event-card mode-${mode} tone-${tone} ${direction ? `direction-${direction}` : ""
                }`}
        >
            <figure className="event-figure">
                <img src={occurrence.image} alt={occurrence.name} />
            </figure>

            <div className="event-title" aria-label={occurrence.name}>
                <img
                    className="event-title-icon"
                    src="/TitlePic.png"
                    alt=""
                    aria-hidden="true"
                />
                <h2 className="event-title-text">{occurrence.name}</h2>
            </div>

            <div className="event-detail-panel" ref={detailPanelRef}>
                <OccurrenceFlowchart
                    key={occurrence.id}
                    occurrence={occurrence}
                    shouldResetScroll={shouldResetScroll}
                    initialScrollState={
                        initialScrollState
                            ? {
                                top: initialScrollState.chartTop,
                                left: initialScrollState.chartLeft,
                            }
                            : null
                    }
                    onScrollStateChange={
                        onScrollStateChange
                            ? (nextChartScroll) =>
                                onScrollStateChange((previousState) => ({
                                    ...previousState,
                                    chartTop: nextChartScroll.top,
                                    chartLeft: nextChartScroll.left,
                                }))
                            : undefined
                    }
                />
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
    const detailCleanupTimerRef = useRef(0);
    const currentOccurrenceRef = useRef(occurrence);
    const displayModeRef = useRef("detail");
    const [scrollState, setScrollState] = useState({
        panelTop: 0,
        panelLeft: 0,
        chartTop: 0,
        chartLeft: 0,
    });

    useEffect(() => {
        return () => {
            window.clearTimeout(switchTimerRef.current);
            window.clearTimeout(revealTimerRef.current);
            window.clearTimeout(detailCleanupTimerRef.current);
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
        window.clearTimeout(detailCleanupTimerRef.current);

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
            setTransitionState((previousState) => {
                if (!previousState) {
                    return previousState;
                }

                return {
                    ...previousState,
                    phase: "hold",
                };
            });

            revealTimerRef.current = window.setTimeout(() => {
                setTransitionState((previousState) => {
                    if (!previousState) {
                        return previousState;
                    }

                    return {
                        ...previousState,
                        phase: "detail",
                    };
                });

                detailCleanupTimerRef.current = window.setTimeout(() => {
                    setDisplayMode("detail");
                    displayModeRef.current = "detail";
                    setTransitionState(null);
                }, DETAIL_MOVE_DURATION);
            }, DETAIL_REVEAL_DELAY);
        }, IMAGE_SWITCH_DURATION);

        return () => {
            window.cancelAnimationFrame(frameId);
            window.cancelAnimationFrame(secondFrameId);
            window.clearTimeout(switchTimerRef.current);
            window.clearTimeout(revealTimerRef.current);
            window.clearTimeout(detailCleanupTimerRef.current);
        };
    }, [occurrence, previousIndex, selectedIndex]);

    if (!currentOccurrence) {
        return <section className="event-viewer" aria-label="事件预览区域" />;
    }

    return (
        <section className="event-viewer" aria-label={`${currentOccurrence.name} 预览区域`}>
            <div className="event-stage">
                <div
                    className={`event-layer event-layer-static ${transitionState ? "is-hidden-during-transition" : ""
                        }`}
                >
                    <EventCard
                        occurrence={currentOccurrence}
                        mode={displayMode}
                        initialScrollState={scrollState}
                        onScrollStateChange={setScrollState}
                    />
                </div>

                {transitionState ? (
                    <>
                        <div className={`event-layer event-layer-out phase-${transitionState.phase}`}>
                            <EventCard
                                occurrence={transitionState.from}
                                mode={transitionState.outgoingMode}
                                tone="outgoing"
                                shouldResetScroll={false}
                                initialScrollState={scrollState}
                            />
                        </div>

                        <div className={`event-layer event-layer-in phase-${transitionState.phase}`}>
                            <EventCard
                                occurrence={transitionState.to}
                                mode={transitionState.phase === "detail" ? "detail" : "focus"}
                                tone="incoming"
                                direction={transitionState.direction}
                                shouldResetScroll={true}
                                initialScrollState={{
                                    panelTop: 0,
                                    panelLeft: 0,
                                    chartTop: 0,
                                    chartLeft: 0,
                                }}
                            />
                        </div>
                    </>
                ) : null}
            </div>
        </section>
    );
}

export default EventViewer;
