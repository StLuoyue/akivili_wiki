import { useEffect, useMemo, useRef, useState } from "react";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";
import EventViewer from "./EventViewer";
import {
    fetchOccurrenceDetail,
    fetchOccurrenceList,
} from "./data/occurrences";
import { modules } from "./modules";
import "./App.css";

function App() {
    const [activeModuleId, setActiveModuleId] = useState(modules[0].id);
    const [occurrences, setOccurrences] = useState([]);
    const [occurrenceDetails, setOccurrenceDetails] = useState({});
    const [selectedOccurrenceId, setSelectedOccurrenceId] = useState("");
    const [previousOccurrenceIndex, setPreviousOccurrenceIndex] = useState(0);
    const pendingDetailRequestsRef = useRef(new Map());

    const activeModule =
        modules.find((module) => module.id === activeModuleId) ?? modules[0];

    useEffect(() => {
        let isCancelled = false;

        const loadOccurrences = async () => {
            try {
                const nextOccurrences = await fetchOccurrenceList();

                if (isCancelled) {
                    return;
                }

                setOccurrences(nextOccurrences);
            } catch (error) {
                console.error("Failed to load occurrence list.", error);
            }
        };

        void loadOccurrences();

        return () => {
            isCancelled = true;
        };
    }, []);

    const selectedOccurrenceIndex = occurrences.findIndex(
        (occurrence) => occurrence.id === selectedOccurrenceId,
    );

    const selectedOccurrenceSummary =
        selectedOccurrenceIndex >= 0 ? occurrences[selectedOccurrenceIndex] : null;

    const selectedOccurrence = useMemo(() => {
        if (!selectedOccurrenceSummary) {
            return null;
        }

        return (
            occurrenceDetails[selectedOccurrenceSummary.id] ?? selectedOccurrenceSummary
        );
    }, [occurrenceDetails, selectedOccurrenceSummary]);

    useEffect(() => {
        if (!selectedOccurrenceSummary) {
            return;
        }

        if (
            Object.prototype.hasOwnProperty.call(
                occurrenceDetails,
                selectedOccurrenceSummary.id,
            )
        ) {
            return;
        }

        if (pendingDetailRequestsRef.current.has(selectedOccurrenceSummary.id)) {
            return;
        }

        const request = fetchOccurrenceDetail(selectedOccurrenceSummary)
            .then((detailOccurrence) => {
                setOccurrenceDetails((previousDetails) => ({
                    ...previousDetails,
                    [detailOccurrence.id]: detailOccurrence,
                }));
            })
            .catch((error) => {
                console.error(
                    `Failed to load occurrence detail: ${selectedOccurrenceSummary.detailUrl}`,
                    error,
                );
            })
            .finally(() => {
                pendingDetailRequestsRef.current.delete(selectedOccurrenceSummary.id);
            });

        pendingDetailRequestsRef.current.set(selectedOccurrenceSummary.id, request);
    }, [occurrenceDetails, selectedOccurrenceSummary]);

    const handleOccurrenceSelect = (occurrenceId) => {
        const nextIndex = occurrences.findIndex(
            (occurrence) => occurrence.id === occurrenceId,
        );

        if (nextIndex === -1 || occurrenceId === selectedOccurrence?.id) {
            return;
        }

        setPreviousOccurrenceIndex(
            selectedOccurrenceIndex >= 0 ? selectedOccurrenceIndex : 0,
        );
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
            <div className="app-bottom">
                <div className="app-bottom-left">
                    <span>©2026-2026 By <a className="app-bottom-link" href="https://github.com/StLuoyue" target="_blank" rel="noopener noreferrer">残阳灬落月</a></span>
                </div>
                <div className="app-bottom-center">
                    <span>本页面仅供学习交流使用，文本资料版权归米哈游所有</span>
                </div>
                <div className="app-bottom-right">
                    <span><a className="app-bottom-link" href="http://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">粤ICP备2026042298号-1</a></span>
                </div>
            </div>
        </div>
    );
}

export default App;
