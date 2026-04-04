import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./OccurrenceFlowchart.css";

function sortByNodeId(left, right) {
  return left.id - right.id;
}

function sortByTarget(left, right) {
  return left.to - right.to;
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
      if (edge.type === "loop" || edge.from === edge.to) {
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

  const roots =
    nodes
    .filter((node) => (indegreeMap.get(node.id) ?? 0) === 0)
    .sort(sortByNodeId);

  const traversalRoots =
    roots.length > 0 ? roots : nodes.slice().sort(sortByNodeId);

  const queue = traversalRoots.map((node) => ({ id: node.id, depth: 0 }));
  const depthMap = new Map(
    traversalRoots.map((entry) => [entry.id, 0]),
  );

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
      isCycle: cycleEdgeIds.has(edge.id),
      isLoop: edge.type === "loop" || edge.from === edge.to,
    })),
  };
}

function FlowNode({ node, setNodeRef }) {
  return (
    <article className="flow-node" ref={setNodeRef(node.id)}>
      <div className="flow-node-header">
        <span className="flow-node-id">节点 {node.id}</span>
        <span className="flow-node-count">{node.text?.length ?? 0} 段对话</span>
      </div>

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
  const [paths, setPaths] = useState([]);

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
      return undefined;
    }

    setPaths([]);

    if (shouldResetScroll) {
      chartRef.current.scrollTop = 0;
      chartRef.current.scrollLeft = 0;
    } else if (initialScrollStateRef.current) {
      chartRef.current.scrollTop = initialScrollStateRef.current.top ?? 0;
      chartRef.current.scrollLeft = initialScrollStateRef.current.left ?? 0;
    }

    const measurePaths = () => {
      const containerRect = chartRef.current?.getBoundingClientRect();

      if (!containerRect) {
        return;
      }

      const nextPaths = flowchart.edges
        .map((edge) => {
          const fromElement = nodeRefs.current.get(edge.from);
          const toElement = nodeRefs.current.get(edge.to);

          if (!fromElement || !toElement) {
            return null;
          }

          const fromRect = fromElement.getBoundingClientRect();
          const toRect = toElement.getBoundingClientRect();

          if (edge.isLoop) {
            const loopStartX = fromRect.right - containerRect.left - 28;
            const loopStartY = fromRect.top - containerRect.top + 30;
            const loopTopY = loopStartY - 44;
            const loopOuterX = fromRect.right - containerRect.left + 40;
            const loopEndY = loopStartY + 76;

            return {
              id: edge.id,
              className: "is-loop",
              d: [
                `M ${loopStartX} ${loopStartY}`,
                `C ${loopOuterX} ${loopTopY}, ${loopOuterX} ${loopEndY}, ${loopStartX} ${loopEndY}`,
                `C ${loopStartX - 22} ${loopEndY - 8}, ${loopStartX - 18} ${loopStartY + 10}, ${loopStartX} ${loopStartY}`,
              ].join(" "),
            };
          }

          const startX = fromRect.left + fromRect.width / 2 - containerRect.left;
          const startY = fromRect.bottom - containerRect.top;
          const endX = toRect.left + toRect.width / 2 - containerRect.left;
          const endY = toRect.top - containerRect.top;
          const midY = startY + (endY - startY) / 2;

          return {
            id: edge.id,
            className: edge.isCycle ? "is-cycle" : "",
            d: `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`,
          };
        })
        .filter(Boolean);

      setPaths(nextPaths);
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

  if (!occurrence) {
    return null;
  }

  return (
    <section className="occurrence-flow">
      <header className="occurrence-flow-header">
        <h2>{occurrence.name}</h2>
        <p>根据 `nodes` 与 `edges` 生成的纵向流程图，节点中展示对话角色与内容。</p>
      </header>

      <div className="occurrence-flowchart" ref={chartRef}>
        <svg
          className="occurrence-flowchart-lines"
          aria-hidden="true"
          width="100%"
          height="100%"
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
