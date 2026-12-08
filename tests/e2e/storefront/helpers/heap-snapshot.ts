/** Analyze in Node, without injecting probes or retaining JSHandles in the app.
 * Property shapes identify GSAP 3 objects even in a minified production bundle.
 * Counts describe live references, not retained bytes or GPU/image allocations.
 */
type HeapSnapshot = {
  snapshot: {
    meta: {
      node_fields: string[];
      node_types: (string[] | string)[];
      edge_fields: string[];
      edge_types: (string[] | string)[];
    };
  };
  nodes: number[];
  edges: number[];
  strings: string[];
};

export type GsapHeapSummary = {
  contexts: number;
  tweens: number;
  timelines: number;
  scrollTriggers: number;
  contextAnimations: number;
  contextEntries: number;
  largestContexts: { heapId: number; entries: number; animations: number }[];
};

export function summarizeGsapHeap(snapshot: HeapSnapshot): GsapHeapSummary {
  const { nodes, edges, strings } = snapshot;
  const meta = snapshot.snapshot.meta;
  const nf = meta.node_fields;
  const ef = meta.edge_fields;
  const nodeTypes = meta.node_types[nf.indexOf("type")] as string[];
  const edgeTypes = meta.edge_types[ef.indexOf("type")] as string[];
  const nodeType = nf.indexOf("type");
  const edgeCount = nf.indexOf("edge_count");
  const nodeId = nf.indexOf("id");
  const edgeType = ef.indexOf("type");
  const edgeName = ef.indexOf("name_or_index");
  const edgeTo = ef.indexOf("to_node");
  if ([nodeType, edgeCount, nodeId, edgeType, edgeName, edgeTo].some((value) => value < 0))
    throw new Error("Unsupported V8 heap snapshot schema");
  const starts = new Map<number, number>();
  const animations = new Set<number>();
  const contexts: { offset: number; data: number }[] = [];
  let tweens = 0;
  let timelines = 0;
  let scrollTriggers = 0;
  let cursor = 0;
  for (let offset = 0; offset < nodes.length; offset += nf.length) {
    starts.set(offset, cursor);
    const end = cursor + nodes[offset + edgeCount] * ef.length;
    if (nodeTypes[nodes[offset + nodeType]] === "object") {
      const properties = new Map<string, number>();
      for (let edge = cursor; edge < end; edge += ef.length) {
        if (edgeTypes[edges[edge + edgeType]] === "property")
          properties.set(strings[edges[edge + edgeName]], edges[edge + edgeTo]);
      }
      if (properties.has("_targets") && properties.has("_ptLookup")) {
        animations.add(offset);
        tweens++;
      } else if (
        properties.has("_first") &&
        properties.has("_last") &&
        properties.has("smoothChildTiming")
      ) {
        animations.add(offset);
        timelines++;
      }
      if (
        properties.has("_r") &&
        properties.has("isReverted") &&
        properties.has("data") &&
        properties.has("id")
      )
        contexts.push({ offset, data: properties.get("data")! });
      if (
        properties.has("trigger") &&
        properties.has("scroller") &&
        properties.has("start") &&
        properties.has("end") &&
        properties.has("refresh") &&
        properties.has("getVelocity") &&
        properties.has("endAnimation")
      )
        scrollTriggers++;
    }
    cursor = end;
  }
  const retained = new Set<number>();
  const summaries = contexts.map(({ offset, data }) => {
    const start = starts.get(data)!;
    const end = start + nodes[data + edgeCount] * ef.length;
    let entries = 0;
    let count = 0;
    for (let edge = start; edge < end; edge += ef.length) {
      if (edgeTypes[edges[edge + edgeType]] !== "element") continue;
      entries++;
      const target = edges[edge + edgeTo];
      if (animations.has(target)) {
        retained.add(target);
        count++;
      }
    }
    return { heapId: nodes[offset + nodeId], entries, animations: count };
  });
  return {
    contexts: contexts.length,
    tweens,
    timelines,
    scrollTriggers,
    contextAnimations: retained.size,
    contextEntries: summaries.reduce((sum, value) => sum + value.entries, 0),
    largestContexts: summaries.sort((a, b) => b.animations - a.animations).slice(0, 8),
  };
}
