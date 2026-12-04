import { useEffect, useState } from "react";
import { getNotes } from "./api/notes";
import type { Note } from "./types/note";

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getNotes()
      .then(setNotes)
      .catch(() => setError("Could not load notes"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;
  if (notes.length === 0) return <p>No notes yet.</p>;

  return (
    <div>
      <h1>Thread</h1>
      {notes.map((note) => (
        <div key={note._id}>
          <h3>{note.title}</h3>
          <p>{note.content}</p>
          <small>{note.tags.join(", ")}</small>
        </div>
      ))}
    </div>
  );
}

export default App;