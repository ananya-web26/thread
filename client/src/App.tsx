import { useEffect, useState, type FormEvent } from "react";
import { createNote, getNotes } from "./api/notes";
import type { Note } from "./types/note";
import "./App.css";

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getNotes()
      .then((loadedNotes) => {
        if (!cancelled) setNotes(loadedNotes);
      })
      .catch((error: unknown) => {
        console.error("Could not load notes:", error);
        if (!cancelled) setLoadError("Could not load notes. Is the server running?");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();

    if (!title) {
      setFormError("A title is required.");
      return;
    }

    const content = String(formData.get("content") ?? "").trim();
    const tags = [
      ...new Set(
        String(formData.get("tags") ?? "")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      ),
    ];

    setSaving(true);
    try {
      const note = await createNote({ title, content, tags });
      setNotes((currentNotes) => [note, ...currentNotes]);
      setLoadError("");
      form.reset();
    } catch (error: unknown) {
      console.error("Could not save note:", error);
      setFormError("Could not save the note. Check the server and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="thread-app">
      <header className="app-header">
        <a className="brand" href="/" aria-label="Thread home">
          <span className="brand-mark" aria-hidden="true">t</span>
          <span>thread</span>
        </a>
        <span className="header-note">Your personal knowledge garden</span>
      </header>

      <section className="welcome">
        <p className="eyebrow">A PLACE FOR YOUR IDEAS</p>
        <h1>Every thought has a thread.</h1>
        <p className="welcome-copy">
          Save what you learn today. Find the connections tomorrow.
        </p>
      </section>

      <section className="composer" aria-labelledby="composer-heading">
        <div className="section-heading">
          <span className="section-icon" aria-hidden="true">+</span>
          <div>
            <h2 id="composer-heading">Capture a thought</h2>
            <p>Good ideas deserve a place to grow.</p>
          </div>
        </div>

        <form className="note-form" onSubmit={handleSubmit}>
          <label htmlFor="note-title">Title</label>
          <input
            id="note-title"
            name="title"
            placeholder="What do you want to remember?"
            maxLength={200}
            required
          />

          <label htmlFor="note-content">Your note</label>
          <textarea
            id="note-content"
            name="content"
            placeholder="Add a thought, an idea, or something you learned..."
            rows={4}
          />

          <label htmlFor="note-tags">Tags</label>
          <input
            id="note-tags"
            name="tags"
            placeholder="learning, ideas (separate with commas)"
          />

          {formError && <p className="form-error" role="alert">{formError}</p>}

          <div className="form-footer">
            <span className="form-hint">You can add or change tags later.</span>
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save note"}
              {!saving && <span aria-hidden="true"> →</span>}
            </button>
          </div>
        </form>
      </section>

      <section className="notes-section" aria-labelledby="notes-heading">
        <div className="notes-heading">
          <div>
            <p className="eyebrow">YOUR COLLECTION</p>
            <h2 id="notes-heading">Recent notes</h2>
          </div>
          <span className="note-count">{notes.length}</span>
        </div>

        {loading && <p className="state-message">Gathering your notes...</p>}
        {loadError && <p className="state-message state-error" role="alert">{loadError}</p>}
        {!loading && !loadError && notes.length === 0 && (
          <p className="state-message">Your garden is quiet. Save your first note above.</p>
        )}

        {notes.length > 0 && (
          <div className="note-grid">
            {notes.map((note) => (
              <article className="note-card" key={note._id}>
                <h3>{note.title}</h3>
                {note.content && <p className="note-content">{note.content}</p>}
                {note.tags.length > 0 && (
                  <ul className="tag-list" aria-label="Tags">
                    {note.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;