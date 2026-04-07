import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./OccurrenceFlowchart.css";

function sortByNodeId(left, right) {
  return left.id - right.id;
}

function sortByTarget(left, right) {
  return left.to - right.to;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function detectCycleEdgeIds(nodes, edges) {
  const adjacencyMap = new Map(nodes.map((node) => [node.id, []]));
  const visitState = new Map();
  const cycleEdgeIds = new Set(
    edges
      .filter((edge) => edge.type === "loop")
      .map((edge) => edge.id),
  );

  edges.forEach((edge) => {
    adjacencyMap.get(edge.from)?.push(edge);
  });

  adjacencyMap.forEach((edgeList) => {
    edgeList.sort(sortByTarget);
  });

  const visit = (nodeId) => {
    visitState.set(nodeId, "visiting");

    (adjacencyMap.get(nodeId) ?? []).forEach((edge) => {
      if (edge.type === "loop") {
        cycleEdgeIds.add(edge.id);
        return;
      }

      const nextState = visitState.get(edge.to);

      if (nextState === "visiting") {
        cycleEdgeIds.add(edge.id);
        return;
      }

      if (nextState !== "visited") {
        visit(edge.to);
      }
    });

    visitState.set(nodeId, "visited");
  };

  nodes
    .slice()
    .sort(sortByNodeId)
    .forEach((node) => {
      if (!visitState.has(node.id)) {
        visit(node.id);
      }
    });

  return cycleEdgeIds;
}

function buildFlowchart(content) {
  const nodes = content?.nodes ?? [];
  const edges = content?.edges ?? [];

  if (nodes.length === 0) {
    return {
      rows: [],
      edges: [],
    };
  }

  const cycleEdgeIds = detectCycleEdgeIds(nodes, edges);
  const layoutEdges = edges.filter((edge) => !cycleEdgeIds.has(edge.id));
  const adjacencyMap = new Map(nodes.map((node) => [node.id, []]));
  const indegreeMap = new Map(nodes.map((node) => [node.id, 0]));

  layoutEdges.forEach((edge) => {
    adjacencyMap.get(edge.from)?.push(edge);
    indegreeMap.set(edge.to, (indegreeMap.get(edge.to) ?? 0) + 1);
  });

  adjacencyMap.forEach((edgeList) => {
    edgeList.sort(sortByTarget);
  });

  const roots = nodes
    .filter((node) => (indegreeMap.get(node.id) ?? 0) === 0)
    .sort(sortByNodeId);

  const traversalRoots =
    roots.length > 0 ? roots : nodes.slice().sort(sortByNodeId);

  const queue = traversalRoots.map((node) => ({ id: node.id, depth: 0 }));
  const depthMap = new Map(traversalRoots.map((entry) => [entry.id, 0]));

  while (queue.length > 0) {
    const current = queue.shift();

    if (!current) {
      continue;
    }

    (adjacencyMap.get(current.id) ?? []).forEach((edge) => {
      const nextDepth = current.depth + 1;
      const nextId = edge.to;

      if (!depthMap.has(nextId) || nextDepth > (depthMap.get(nextId) ?? 0)) {
        depthMap.set(nextId, nextDepth);
        queue.push({ id: nextId, depth: nextDepth });
      }
    });
  }

  nodes.forEach((node) => {
    if (!depthMap.has(node.id)) {
      depthMap.set(node.id, 0);
    }
  });

  const rowMap = new Map();

  nodes.forEach((node) => {
    const depth = depthMap.get(node.id) ?? 0;
    const currentRow = rowMap.get(depth) ?? [];
    currentRow.push(node);
    currentRow.sort((left, right) => left.id - right.id);
    rowMap.set(depth, currentRow);
  });

  const rows = [...rowMap.entries()]
    .sort((left, right) => left[0] - right[0])
    .map(([depth, rowNodes]) => ({
      depth,
      nodes: rowNodes,
    }));

  return {
    rows,
    edges: edges.map((edge) => ({
      ...edge,
      isCycle:
        cycleEdgeIds.has(edge.id) ||
        (depthMap.get(edge.from) ?? 0) >= (depthMap.get(edge.to) ?? 0),
      isLoopType: edge.type === "loop",
      isSelfLoop: edge.from === edge.to,
    })),
  };
}

function FlowNode({ node, setNodeRef }) {
  return (
    <article className="flow-node" ref={setNodeRef(node.id)}>
      <div className="flow-node-body">
        {(node.text ?? []).map((entry, index) => (
          <section className="flow-entry" key={`${node.id}-${index}`}>
            <span className="flow-entry-role">{entry.role}</span>
            <p>{entry.message}</p>
          </section>
        ))}
      </div>
    </article>
  );
}

function OccurrenceFlowchart({
  occurrence,
  shouldResetScroll = true,
  initialScrollState = null,
  onScrollStateChange,
}) {
  const chartRef = useRef(null);
  const nodeRefs = useRef(new Map());
  const initialScrollStateRef = useRef(initialScrollState);
  const dragStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startScrollLeft: 0,
    startScrollTop: 0,
  });
  const [paths, setPaths] = useState([]);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const flowchart = useMemo(
    () => buildFlowchart(occurrence?.content),
    [occurrence],
  );

  const setNodeRef = useCallback(
    (nodeId) => (element) => {
      if (element) {
        nodeRefs.current.set(nodeId, element);
      } else {
        nodeRefs.current.delete(nodeId);
      }
    },
    [],
  );

  useEffect(() => {
    initialScrollStateRef.current = initialScrollState;
  }, [initialScrollState]);

  useLayoutEffect(() => {
    if (!chartRef.current || flowchart.rows.length === 0) {
      setPaths([]);
      setCanvasSize({ width: 0, height: 0 });
      return undefined;
    }

    setPaths([]);
    const firstNodeId = flowchart.rows[0]?.nodes[0]?.id;
    let hasAppliedInitialPosition = false;

    if (shouldResetScroll) {
      chartRef.current.scrollTop = 0;
      chartRef.current.scrollLeft = 0;
    } else if (initialScrollStateRef.current) {
      chartRef.current.scrollTop = initialScrollStateRef.current.top ?? 0;
      chartRef.current.scrollLeft = initialScrollStateRef.current.left ?? 0;
    }

    const measurePaths = () => {
      const chartElement = chartRef.current;
      const containerRect = chartElement?.getBoundingClientRect();

      if (!chartElement || !containerRect) {
        return;
      }

      setCanvasSize({
        width: chartElement.scrollWidth,
        height: chartElement.scrollHeight,
      });

      const nextPaths = flowchart.edges
        .map((edge) => {
          const fromElement = nodeRefs.current.get(edge.from);
          const toElement = nodeRefs.current.get(edge.to);

          if (!fromElement || !toElement) {
            return null;
          }

          const fromRect = fromElement.getBoundingClientRect();
          const toRect = toElement.getBoundingClientRect();
          const scrollLeft = chartElement.scrollLeft;
          const scrollTop = chartElement.scrollTop;

          if (edge.isSelfLoop) {
            const startX =
              fromRect.left - containerRect.left + scrollLeft + fromRect.width / 2;
            const startY = fromRect.bottom - containerRect.top + scrollTop;
            const endX = startX;
            const endY = fromRect.top - containerRect.top + scrollTop;
            const loopWidth = Math.max(fromRect.width * 0.38, 64);
            const lowerY = startY + 56;
            const upperY = endY - 28;
            const outerX = startX + loopWidth;

            return {
              id: edge.id,
              className: "is-loop",
              d: [
                `M ${startX} ${startY}`,
                `C ${startX} ${lowerY}, ${outerX} ${lowerY}, ${outerX} ${(startY + endY) / 2}`,
                `C ${outerX} ${upperY}, ${endX} ${upperY}, ${endX} ${endY}`,
              ].join(" "),
            };
          }

          if (edge.isCycle) {
            const startX =
              fromRect.left - containerRect.left + scrollLeft + fromRect.width / 2;
            const startY = fromRect.bottom - containerRect.top + scrollTop;
            const endX =
              toRect.left - containerRect.left + scrollLeft + toRect.width / 2;
            const endY = toRect.top - containerRect.top + scrollTop;
            const curveDepth = Math.max(32, Math.abs(endY - startY) * 0.35);
            const startControlY = startY + curveDepth;
            const endControlY = endY - curveDepth;

            return {
              id: edge.id,
              className: edge.isLoopType ? "is-loop" : "is-cycle",
              d: `M ${startX} ${startY} C ${startX} ${startControlY}, ${endX} ${endControlY}, ${endX} ${endY}`,
            };
          }

          const startX =
            fromRect.left - containerRect.left + scrollLeft + fromRect.width / 2;
          const startY = fromRect.bottom - containerRect.top + scrollTop;
          const endX =
            toRect.left - containerRect.left + scrollLeft + toRect.width / 2;
          const endY = toRect.top - containerRect.top + scrollTop;
          const midY = startY + (endY - startY) / 2;

          return {
            id: edge.id,
            className: edge.isCycle ? "is-cycle" : "",
            d: `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`,
          };
        })
        .filter(Boolean);

      setPaths(nextPaths);

      if (!hasAppliedInitialPosition && shouldResetScroll) {
        const chartElement = chartRef.current;
        const firstNodeElement =
          firstNodeId !== undefined ? nodeRefs.current.get(firstNodeId) : null;

        if (chartElement && firstNodeElement) {
          const chartRect = chartElement.getBoundingClientRect();
          const firstNodeRect = firstNodeElement.getBoundingClientRect();
          const nodeCenterOffset =
            firstNodeRect.left - chartRect.left + firstNodeRect.width / 2;
          const targetScrollLeft = clamp(
            nodeCenterOffset - chartElement.clientWidth / 2,
            0,
            Math.max(0, chartElement.scrollWidth - chartElement.clientWidth),
          );

          chartElement.scrollLeft = targetScrollLeft;
        }

        hasAppliedInitialPosition = true;
      }
    };

    measurePaths();
    const frameId = window.requestAnimationFrame(measurePaths);
    const resizeObserver = new ResizeObserver(measurePaths);

    resizeObserver.observe(chartRef.current);
    nodeRefs.current.forEach((nodeElement) => {
      resizeObserver.observe(nodeElement);
    });

    window.addEventListener("resize", measurePaths);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", measurePaths);
    };
  }, [flowchart, occurrence?.id, shouldResetScroll]);

  useEffect(() => {
    if (!chartRef.current || !onScrollStateChange) {
      return undefined;
    }

    const handleScroll = () => {
      onScrollStateChange({
        top: chartRef.current?.scrollTop ?? 0,
        left: chartRef.current?.scrollLeft ?? 0,
      });
    };

    const element = chartRef.current;
    element.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      element.removeEventListener("scroll", handleScroll);
    };
  }, [onScrollStateChange]);

  useEffect(() => {
    const chartElement = chartRef.current;

    if (!chartElement) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }

      dragStateRef.current = {
        active: true,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startScrollLeft: chartElement.scrollLeft,
        startScrollTop: chartElement.scrollTop,
      };

      chartElement.classList.add("is-dragging");
      document.body.classList.add("is-flowchart-dragging");
      chartElement.setPointerCapture(event.pointerId);
      event.preventDefault();
    };

    const handlePointerMove = (event) => {
      if (
        !dragStateRef.current.active ||
        dragStateRef.current.pointerId !== event.pointerId
      ) {
        return;
      }

      const deltaX = event.clientX - dragStateRef.current.startX;
      const deltaY = event.clientY - dragStateRef.current.startY;

      chartElement.scrollLeft = dragStateRef.current.startScrollLeft - deltaX;
      chartElement.scrollTop = dragStateRef.current.startScrollTop - deltaY;
      event.preventDefault();
    };

    const endDragging = (event) => {
      if (
        !dragStateRef.current.active ||
        dragStateRef.current.pointerId !== event.pointerId
      ) {
        return;
      }

      dragStateRef.current = {
        active: false,
        pointerId: null,
        startX: 0,
        startY: 0,
        startScrollLeft: 0,
        startScrollTop: 0,
      };

      chartElement.classList.remove("is-dragging");
      document.body.classList.remove("is-flowchart-dragging");

      if (chartElement.hasPointerCapture(event.pointerId)) {
        chartElement.releasePointerCapture(event.pointerId);
      }
    };

    chartElement.addEventListener("pointerdown", handlePointerDown);
    chartElement.addEventListener("pointermove", handlePointerMove);
    chartElement.addEventListener("pointerup", endDragging);
    chartElement.addEventListener("pointercancel", endDragging);

    return () => {
      chartElement.removeEventListener("pointerdown", handlePointerDown);
      chartElement.removeEventListener("pointermove", handlePointerMove);
      chartElement.removeEventListener("pointerup", endDragging);
      chartElement.removeEventListener("pointercancel", endDragging);
      chartElement.classList.remove("is-dragging");
      document.body.classList.remove("is-flowchart-dragging");
    };
  }, []);

  if (!occurrence) {
    return null;
  }

  return (
    <section className="occurrence-flow">
      <div className="occurrence-flowchart" ref={chartRef}>
        <svg
          className="occurrence-flowchart-lines"
          aria-hidden="true"
          width={canvasSize.width}
          height={canvasSize.height}
        >
          {paths.map((path) => (
            <path key={path.id} d={path.d} className={path.className} />
          ))}
        </svg>

        <div className="occurrence-flowchart-rows">
          {flowchart.rows.map((row) => (
            <div className="flow-row" key={row.depth}>
              {row.nodes.map((node) => (
                <FlowNode key={node.id} node={node} setNodeRef={setNodeRef} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OccurrenceFlowchart;
