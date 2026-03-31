import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./OccurrenceFlowchart.css";

function buildFlowchart(content) {
  const nodes = content?.nodes ?? [];
  const edges = content?.edges ?? [];

  if (nodes.length === 0) {
    return {
      rows: [],
      edges: [],
    };
  }

  const adjacencyMap = new Map(nodes.map((node) => [node.id, []]));
  const indegreeMap = new Map(nodes.map((node) => [node.id, 0]));

  edges.forEach((edge) => {
    adjacencyMap.get(edge.from)?.push(edge.to);
    indegreeMap.set(edge.to, (indegreeMap.get(edge.to) ?? 0) + 1);
  });

  const roots = nodes
    .filter((node) => (indegreeMap.get(node.id) ?? 0) === 0)
    .sort((left, right) => left.id - right.id);

  const queue = roots.map((node) => ({ id: node.id, depth: 0 }));
  const depthMap = new Map(queue.map((entry) => [entry.id, entry.depth]));

  while (queue.length > 0) {
    const current = queue.shift();

    if (!current) {
      continue;
    }

    const nextNodes = [...(adjacencyMap.get(current.id) ?? [])].sort(
      (left, right) => left - right,
    );

    nextNodes.forEach((nextId) => {
      const nextDepth = current.depth + 1;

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
    edges,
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
          const startX = fromRect.left + fromRect.width / 2 - containerRect.left;
          const startY = fromRect.bottom - containerRect.top;
          const endX = toRect.left + toRect.width / 2 - containerRect.left;
          const endY = toRect.top - containerRect.top;
          const midY = startY + (endY - startY) / 2;

          return {
            id: edge.id,
            d: `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`,
          };
        })
        .filter(Boolean);

      setPaths(nextPaths);
    };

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
            <path key={path.id} d={path.d} />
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
