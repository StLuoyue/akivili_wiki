import { useEffect, useLayoutEffect, useRef, useState } from "react";
import OccurrenceFlowchart from "./OccurrenceFlowchart";
import { resolveAssetUrl } from "./utils/runtimePaths";
import "./EventViewer.css";

const IMAGE_SWITCH_DURATION = 520;
const DETAIL_REVEAL_DELAY = 220;
const DETAIL_MOVE_DURATION = 460;

function WelcomeScreen() {
    return (
        <div className="event-welcome">
            <p className="event-welcome-kicker">Hello Trailblazer</p>
            <h1 className="event-welcome-title">欢迎访问akivili.wiki</h1>
            <p className="event-welcome-copy">
                这是一个收录崩坏：星穹铁道中已公开但无法直接查询的文字内容
                （即不在游戏内百科中，也少有wiki收录）的网站，目前已有模块：
            </p>
            <p className="event-welcome-copy">
                差分宇宙：乐园漫记事件的对话文字（截至4.1版本，更新中）
            </p>
            <p className="event-welcome-copy">
                目前的资料来源全靠个人手刷，因此需要各位开拓者的帮助，如果您在游戏中发现本网站没有收录的事件分支，请{" "}
                <a
                    className="event-welcome-link"
                    href="https://space.bilibili.com/131414085"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    向我反馈
                </a>
                （截图或文字或特定格式的json文件，文字请注明选项分支）。本网站已在GitHub开源，所有已收录的文本也在其中：
            </p>
            <a
                className="event-welcome-link"
                href="https://github.com/StLuoyue/akivili_wiki"
                target="_blank"
                rel="noopener noreferrer"
            >
                https://github.com/StLuoyue/akivili_wiki
            </a>
            <p className="event-welcome-copy">
                tips:
            </p>
            <p className="event-welcome-copy">
                1、善用浏览器的搜索功能可以快速查找您需要的内容。
            </p><p className="event-welcome-copy">
                2、本站仅收录已公开的正式服文本，不包含任何游戏数据和测试服剧情等未公开内容。
            </p>
        </div>
    );
}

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
        if (!detailPanelRef.current) {
            return;
        }

        if (!shouldResetScroll) {
            if (!initialScrollStateRef.current) {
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
                    src={resolveAssetUrl("/TitlePic.png")}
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

        window.clearTimeout(switchTimerRef.current);
        window.clearTimeout(revealTimerRef.current);
        window.clearTimeout(detailCleanupTimerRef.current);

        const isInitialEnter = !currentOccurrenceRef.current;

        if (!isInitialEnter && currentOccurrenceRef.current.id === occurrence.id) {
            setCurrentOccurrence(occurrence);
            currentOccurrenceRef.current = occurrence;
            return undefined;
        }

        const direction = isInitialEnter
            ? "from-bottom"
            : selectedIndex > previousIndex
                ? "from-bottom"
                : "from-top";
        const nextOccurrence = occurrence;

        setTransitionState({
            from: currentOccurrenceRef.current,
            to: nextOccurrence,
            direction,
            outgoingMode: isInitialEnter ? "welcome" : displayModeRef.current,
            phase: "prepare",
            fromWelcome: isInitialEnter,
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

    if (!currentOccurrence && !transitionState) {
        return (
            <section className="event-viewer" aria-label="欢迎页面">
                <div className="event-stage event-stage-welcome">
                    <WelcomeScreen />
                </div>
            </section>
        );
    }

    const ariaOccurrence = currentOccurrence ?? transitionState?.to ?? null;

    return (
        <section
            className="event-viewer"
            aria-label={`${ariaOccurrence?.name ?? "事件"} 预览区域`}
        >
            <div className="event-stage">
                {currentOccurrence ? (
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
                ) : null}

                {transitionState ? (
                    <>
                        {transitionState.fromWelcome ? (
                            <div
                                className={`event-layer event-layer-welcome phase-${transitionState.phase}`}
                            >
                                <WelcomeScreen />
                            </div>
                        ) : (
                            <div
                                className={`event-layer event-layer-out phase-${transitionState.phase}`}
                            >
                                <EventCard
                                    occurrence={transitionState.from}
                                    mode={transitionState.outgoingMode}
                                    tone="outgoing"
                                    shouldResetScroll={false}
                                    initialScrollState={scrollState}
                                />
                            </div>
                        )}

                        <div
                            className={`event-layer event-layer-in phase-${transitionState.phase}`}
                        >
                            <EventCard
                                occurrence={transitionState.to}
                                mode={transitionState.phase === "detail" ? "detail" : "focus"}
                                tone="incoming"
                                direction={transitionState.direction}
                                shouldResetScroll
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
