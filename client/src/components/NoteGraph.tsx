import { useMemo, useRef } from "react";
import ForceGraph2D, { type ForceGraphMethods } from "react-force-graph-2d";
import type { Note } from "../types/note";

interface NoteGraphProps {
  notes: Note[];
  selectedNoteId: string | null;
  onSelectNote: (noteId: string) => void;
}

export function NoteGraph({
  notes,
  selectedNoteId,
  onSelectNote,
}: NoteGraphProps) {
  const graphRef = useRef<ForceGraphMethods | undefined>(undefined);
  const graphData = useMemo(() => {
    const visibleIds = new Set(notes.map((note) => note._id));
    const edgeIds = new Set<string>();
    const links: { source: string; target: string }[] = [];

    for (const note of notes) {
      for (const linkId of note.links ?? []) {
        const edgeId = [note._id, linkId].sort().join(":");
        if (!visibleIds.has(linkId) || edgeIds.has(edgeId)) continue;

        edgeIds.add(edgeId);
        links.push({ source: note._id, target: linkId });
      }
    }

    return {
      nodes: notes.map((note) => ({
        id: note._id,
        title: note.title,
        content: note.content,
        tags: note.tags,
      })),
      links,
    };
  }, [notes]);
  const selectedNote = notes.find((note) => note._id === selectedNoteId);

  return (
    <div className="graph-view">
      <div className="graph-canvas">
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          backgroundColor="#0e1415"
          nodeCanvasObjectMode={() => "replace"}
          nodeCanvasObject={(node, context, globalScale) => {
            if (node.x === undefined || node.y === undefined) return;
            drawNoteNode(
              context,
              node.x,
              node.y,
              node.title,
              node.tags,
              globalScale,
              String(node.id) === selectedNoteId
            );
          }}
          nodePointerAreaPaint={(node, color, context, globalScale) => {
            if (node.x === undefined || node.y === undefined) return;
            const width = 182 / globalScale;
            const height = 70 / globalScale;
            context.fillStyle = color;
            context.fillRect(
              node.x - width / 2,
              node.y - height / 2,
              width,
              height
            );
          }}
          nodeLabel={(node) => node.title}
          nodeRelSize={5}
          linkColor={() => "rgba(110, 190, 151, 0.48)"}
          linkWidth={1.25}
          cooldownTicks={100}
          onEngineStop={() => graphRef.current?.zoomToFit(500, 140)}
          onNodeClick={(node) => {
            if (node.id !== undefined) onSelectNote(String(node.id));
          }}
        />
      </div>

      {selectedNote && (
        <aside className="graph-note-details" aria-live="polite">
          <div>
            <p className="eyebrow">SELECTED NOTE</p>
            <h3>{selectedNote.title}</h3>
            {selectedNote.content && <p>{selectedNote.content}</p>}
          </div>
          <span>
            {(selectedNote.links ?? []).length} connected{" "}
            {(selectedNote.links ?? []).length === 1 ? "note" : "notes"}
          </span>
        </aside>
      )}
    </div>
  );
}

function drawNoteNode(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  title: string,
  tags: string[],
  globalScale: number,
  selected: boolean
) {
  const scale = Math.max(globalScale, 0.1);
  const width = 182 / scale;
  const height = 70 / scale;
  const left = x - width / 2;
  const top = y - height / 2;
  const radius = 8 / scale;

  context.save();
  context.beginPath();
  context.roundRect(left, top, width, height, radius);
  context.fillStyle = selected ? "#1b2b26" : "#151d1e";
  context.fill();
  context.strokeStyle = selected ? "#79d5b0" : "#344345";
  context.lineWidth = (selected ? 1.5 : 1) / scale;
  context.stroke();
  context.beginPath();
  context.moveTo(left + radius, top + 1 / scale);
  context.lineTo(left + radius, top + height - 1 / scale);
  context.strokeStyle = selected ? "#92e5bf" : "#68b58f";
  context.lineWidth = 2 / scale;
  context.stroke();

  context.textAlign = "left";
  context.textBaseline = "middle";
  context.fillStyle = "#e3ebe6";
  context.font = `600 ${12 / scale}px system-ui, sans-serif`;
  context.fillText(title, left + 13 / scale, y - 7 / scale, width - 24 / scale);

  context.fillStyle = "#91a39a";
  context.font = `${9 / scale}px system-ui, sans-serif`;
  context.fillText(
    tags.slice(0, 2).map((tag) => `#${tag}`).join("  ") || "No tags yet",
    left + 13 / scale,
    y + 13 / scale,
    width - 24 / scale
  );
  context.restore();
}
