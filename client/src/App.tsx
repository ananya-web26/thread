import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  createNote,
  deleteNote,
  getNotes,
  updateNote,
  updateNoteLinks,
} from "./api/notes";
import {
  getApiErrorMessage,
  getCurrentUser,
  logout,
} from "./api/auth";
import { AuthScreen } from "./components/AuthScreen";
import { ChangePasswordDialog } from "./components/ChangePasswordDialog";
import type { Note } from "./types/note";
import type { AuthUser } from "./types/auth";
import { getTagColor } from "./utils/tagColors";
import "./App.css";

const NoteGraph = lazy(() =>
  import("./components/NoteGraph").then(({ NoteGraph }) => ({
    default: NoteGraph,
  }))
);

function parseTags(value: FormDataEntryValue | null): string[] {
  return [
    ...new Set(
      String(value ?? "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    ),
  ];
}

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [linkingId, setLinkingId] = useState<string | null>(null);
  const [selectedLinks, setSelectedLinks] = useState<string[]>([]);
  const [busyNoteId, setBusyNoteId] = useState<string | null>(null);
  const [noteActionError, setNoteActionError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [notesView, setNotesView] = useState<"list" | "graph">("graph");
  const [selectedGraphNoteId, setSelectedGraphNoteId] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const availableTags = useMemo(
    () => [...new Set(notes.flatMap((note) => note.tags))].sort((a, b) => a.localeCompare(b)),
    [notes]
  );
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleNotes = useMemo(
    () =>
      notes.filter((note) => {
        const matchesSearch =
          !normalizedSearch ||
          [note.title, note.content, ...note.tags].some((value) =>
            value.toLowerCase().includes(normalizedSearch)
          );
        const matchesTag = !selectedTag || note.tags.includes(selectedTag);

        return matchesSearch && matchesTag;
      }),
    [notes, normalizedSearch, selectedTag]
  );

  useEffect(() => {
    let cancelled = false;

    getCurrentUser()
      .then((currentUser) => {
        if (!cancelled) setUser(currentUser);
      })
      .catch((error: unknown) => {
        console.error("Could not check the current session:", error);
        if (!cancelled) {
          setAuthError(
            getApiErrorMessage(
              error,
              "Could not connect to Thread. Check that the server is running."
            )
          );
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingAuth(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;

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
  }, [user]);

  async function handleLogout() {
    setSigningOut(true);
    setNoteActionError("");
    try {
      await logout();
      setUser(null);
      setNotes([]);
      setLoading(true);
      setLoadError("");
      setSelectedGraphNoteId(null);
    } catch (error: unknown) {
      console.error("Could not sign out:", error);
      setNoteActionError(
        getApiErrorMessage(error, "Could not sign out. Please try again.")
      );
    } finally {
      setSigningOut(false);
    }
  }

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
    const tags = parseTags(formData.get("tags"));

    setSaving(true);
    try {
      const note = await createNote({ title, content, tags });
      setNotes((currentNotes) => [note, ...currentNotes]);
      setLoadError("");
      form.reset();
      setShowComposer(false);
    } catch (error: unknown) {
      console.error("Could not save note:", error);
      setFormError("Could not save the note. Check the server and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSubmit(
    event: FormEvent<HTMLFormElement>,
    noteId: string
  ) {
    event.preventDefault();
    setNoteActionError("");

    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();

    if (!title) {
      setNoteActionError("A title is required.");
      return;
    }

    const content = String(formData.get("content") ?? "").trim();
    const tags = parseTags(formData.get("tags"));

    setBusyNoteId(noteId);
    try {
      const updatedNote = await updateNote(noteId, { title, content, tags });
      setNotes((currentNotes) =>
        currentNotes.map((note) =>
          note._id === updatedNote._id ? updatedNote : note
        )
      );
      setEditingId(null);
    } catch (error: unknown) {
      console.error("Could not update note:", error);
      setNoteActionError("Could not update the note. Please try again.");
    } finally {
      setBusyNoteId(null);
    }
  }

  async function handleDelete(noteId: string) {
    const note = notes.find((item) => item._id === noteId);
    if (!note || !window.confirm(`Delete "${note.title}"? This cannot be undone.`)) {
      return;
    }

    setNoteActionError("");
    setBusyNoteId(noteId);
    try {
      await deleteNote(noteId);
      setNotes((currentNotes) =>
        currentNotes
          .filter((item) => item._id !== noteId)
          .map((item) => ({
            ...item,
            links: (item.links ?? []).filter((linkId) => linkId !== noteId),
          }))
      );
      setEditingId((currentId) => (currentId === noteId ? null : currentId));
      setLinkingId((currentId) => (currentId === noteId ? null : currentId));
    } catch (error: unknown) {
      console.error("Could not delete note:", error);
      setNoteActionError("Could not delete the note. Please try again.");
    } finally {
      setBusyNoteId(null);
    }
  }

  async function handleLinksSubmit(
    event: FormEvent<HTMLFormElement>,
    noteId: string
  ) {
    event.preventDefault();
    setNoteActionError("");
    setBusyNoteId(noteId);

    try {
      const updatedNote = await updateNoteLinks(noteId, selectedLinks);
      setNotes((currentNotes) =>
        currentNotes.map((note) => {
          if (note._id === updatedNote._id) return updatedNote;

          const currentLinks = note.links ?? [];
          const wasLinked = currentLinks.includes(updatedNote._id);
          const shouldBeLinked = updatedNote.links.includes(note._id);
          if (wasLinked === shouldBeLinked) return note;

          return {
            ...note,
            links: shouldBeLinked
              ? [...currentLinks, updatedNote._id]
              : currentLinks.filter((linkId) => linkId !== updatedNote._id),
          };
        })
      );
      setLinkingId(null);
    } catch (error: unknown) {
      console.error("Could not save note links:", error);
      setNoteActionError("Could not save the connections. Please try again.");
    } finally {
      setBusyNoteId(null);
    }
  }

  if (checkingAuth) {
    return (
      <main className="auth-page">
        <p className="state-message">Checking your account...</p>
      </main>
    );
  }

  if (!user) {
    return <AuthScreen initialError={authError} onAuthenticated={setUser} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Thread home">
          <span className="brand-mark" aria-hidden="true">t</span>
          <span className="brand-copy">
            <strong>thread</strong>
            <small>PERSONAL KNOWLEDGE GARDEN</small>
          </span>
        </a>

        <div className="sidebar-divider" />
        <p className="sidebar-label">Workspace</p>
        <nav className="sidebar-nav" aria-label="Workspace">
          <button
            type="button"
            className={notesView === "graph" ? "is-active" : ""}
            aria-current={notesView === "graph" ? "page" : undefined}
            onClick={() => setNotesView("graph")}
          >
            <span aria-hidden="true">⌘</span>
            Knowledge graph
            <span className="nav-count">{notes.length}</span>
          </button>
          <button
            type="button"
            className={notesView === "list" ? "is-active" : ""}
            aria-current={notesView === "list" ? "page" : undefined}
            onClick={() => setNotesView("list")}
          >
            <span aria-hidden="true">▤</span>
            All notes
          </button>
        </nav>

        <div className="sidebar-divider" />
        <div className="sidebar-label-row">
          <p className="sidebar-label">Tags</p>
          {selectedTag && (
            <button
              className="clear-filter"
              type="button"
              onClick={() => setSelectedTag("")}
            >
              Clear
            </button>
          )}
        </div>
        <nav className="tag-nav" aria-label="Filter by tag">
          <button
            type="button"
            className={!selectedTag ? "is-active" : ""}
            aria-pressed={!selectedTag}
            onClick={() => setSelectedTag("")}
          >
            <span className="tag-dot" aria-hidden="true" />
            All tags
            <span className="nav-count">{notes.length}</span>
          </button>
          {availableTags.map((tag) => (
            <button
              type="button"
              key={tag}
              className={selectedTag === tag ? "is-active" : ""}
              aria-pressed={selectedTag === tag}
              onClick={() => setSelectedTag(tag)}
            >
              <span
                className="tag-dot"
                aria-hidden="true"
                style={{ backgroundColor: getTagColor(tag) }}
              />
              <span className="tag-name">{tag}</span>
              <span className="nav-count">
                {notes.filter((note) => note.tags.includes(tag)).length}
              </span>
            </button>
          ))}
          {availableTags.length === 0 && (
            <p className="sidebar-empty">Tags you add to notes will appear here.</p>
          )}
        </nav>

        <div className="sidebar-footer">
          <span className="connection-indicator" aria-hidden="true" />
          <div>
            <strong>Your garden</strong>
            <span>{notes.length} {notes.length === 1 ? "note" : "notes"} saved</span>
          </div>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <label className="global-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              aria-label="Search notes"
              placeholder="Search your knowledge..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </label>
          <button
            className="new-note-button"
            type="button"
            onClick={() => {
              setFormError("");
              setShowComposer(true);
            }}
          >
            <span aria-hidden="true">+</span>
            New note
          </button>
          <div className="user-controls">
            <span className="user-email">{user.email}</span>
            <button
              className="logout-button"
              type="button"
              onClick={() => setShowPasswordDialog(true)}
            >
              Change password
            </button>
            <button
              className="logout-button"
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
            >
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </header>

        <section className="workspace-content" aria-labelledby="page-title">
          <div className="page-heading">
            <div>
              <p className="eyebrow">YOUR KNOWLEDGE SPACE</p>
              <h1 id="page-title">
                {notesView === "graph" ? "Knowledge graph" : "All notes"}
              </h1>
              <p className="page-description">
                {notesView === "graph"
                  ? "Explore the connections between your thoughts."
                  : "Everything you’ve saved, all in one place."}
              </p>
            </div>
            <div className="heading-tools">
              <span className="visible-count">
                <strong>{visibleNotes.length}</strong>
                {visibleNotes.length === 1 ? " note" : " notes"}
              </span>
              <div className="view-switch" role="group" aria-label="Notes view">
                <button
                  type="button"
                  className={notesView === "graph" ? "is-active" : ""}
                  aria-pressed={notesView === "graph"}
                  onClick={() => setNotesView("graph")}
                >
                  Graph
                </button>
                <button
                  type="button"
                  className={notesView === "list" ? "is-active" : ""}
                  aria-pressed={notesView === "list"}
                  onClick={() => setNotesView("list")}
                >
                  List
                </button>
              </div>
            </div>
          </div>

          {selectedTag && (
            <div className="active-filter">
              <span>Filtering by</span>
              <strong>{selectedTag}</strong>
              <button type="button" onClick={() => setSelectedTag("")} aria-label="Clear tag filter">
                ×
              </button>
            </div>
          )}

          {noteActionError && (
            <p className="form-error" role="alert">{noteActionError}</p>
          )}
          {loading && <p className="state-message">Gathering your notes...</p>}
          {loadError && <p className="state-message state-error" role="alert">{loadError}</p>}
          {!loading && !loadError && notes.length === 0 && (
            <div className="empty-state">
              <span aria-hidden="true">✳</span>
              <h2>Your garden is ready to grow.</h2>
              <p>Capture a thought to start connecting your ideas.</p>
              <button className="new-note-button" type="button" onClick={() => setShowComposer(true)}>
                <span aria-hidden="true">+</span> Create your first note
              </button>
            </div>
          )}
          {!loading && !loadError && notes.length > 0 && visibleNotes.length === 0 && (
            <p className="state-message">No notes match your search or tag.</p>
          )}

          {visibleNotes.length > 0 && (
            notesView === "graph" ? (
              <Suspense fallback={<p className="state-message">Preparing your graph...</p>}>
                <NoteGraph
                  notes={visibleNotes}
                  selectedNoteId={selectedGraphNoteId}
                  onSelectNote={setSelectedGraphNoteId}
                />
              </Suspense>
            ) : (
              <div className="note-grid">
                {visibleNotes.map((note) => {
                  const connectableNotes = notes.filter(
                    (otherNote) => otherNote._id !== note._id
                  );
                  const relatedNotes = (note.links ?? [])
                    .map((linkId) => notes.find((item) => item._id === linkId))
                    .filter((linkedNote): linkedNote is Note => linkedNote !== undefined);

                  return (
                    <article className="note-card" id={`note-${note._id}`} key={note._id}>
                      {editingId === note._id ? (
                        <form
                          className="note-form note-edit-form"
                          onSubmit={(event) => handleEditSubmit(event, note._id)}
                        >
                          <label htmlFor={`edit-title-${note._id}`}>Title</label>
                          <input
                            id={`edit-title-${note._id}`}
                            name="title"
                            defaultValue={note.title}
                            maxLength={200}
                            required
                          />
                          <label htmlFor={`edit-content-${note._id}`}>Your note</label>
                          <textarea
                            id={`edit-content-${note._id}`}
                            name="content"
                            defaultValue={note.content}
                            rows={4}
                          />
                          <label htmlFor={`edit-tags-${note._id}`}>Tags</label>
                          <input
                            id={`edit-tags-${note._id}`}
                            name="tags"
                            defaultValue={note.tags.join(", ")}
                          />
                          <div className="note-actions">
                            <button
                              className="text-button"
                              type="button"
                              onClick={() => setEditingId(null)}
                              disabled={busyNoteId === note._id}
                            >
                              Cancel
                            </button>
                            <button
                              className="text-button"
                              type="submit"
                              disabled={busyNoteId !== null}
                            >
                              {busyNoteId === note._id ? "Saving..." : "Save changes"}
                            </button>
                          </div>
                        </form>
                      ) : linkingId === note._id ? (
                        <form
                          className="link-form"
                          onSubmit={(event) => handleLinksSubmit(event, note._id)}
                        >
                          <h3>Connect related notes</h3>
                          <p className="link-hint">Connections appear on both notes.</p>
                          {connectableNotes.length > 0 ? (
                            <div className="link-options">
                              {connectableNotes.map((otherNote) => (
                                <label className="link-option" key={otherNote._id}>
                                  <input
                                    type="checkbox"
                                    checked={selectedLinks.includes(otherNote._id)}
                                    onChange={(event) => {
                                      setSelectedLinks((currentLinks) =>
                                        event.target.checked
                                          ? [...currentLinks, otherNote._id]
                                          : currentLinks.filter(
                                              (linkId) => linkId !== otherNote._id
                                            )
                                      );
                                    }}
                                  />
                                  <span>{otherNote.title}</span>
                                </label>
                              ))}
                            </div>
                          ) : (
                            <p className="link-hint">
                              Create another note before linking notes together.
                            </p>
                          )}
                          <div className="note-actions">
                            <button
                              className="text-button"
                              type="button"
                              onClick={() => setLinkingId(null)}
                              disabled={busyNoteId === note._id}
                            >
                              Cancel
                            </button>
                            <button
                              className="text-button"
                              type="submit"
                              disabled={busyNoteId !== null || connectableNotes.length === 0}
                            >
                              {busyNoteId === note._id ? "Saving..." : "Save links"}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="note-card-heading">
                            <span className="note-card-mark" aria-hidden="true">✳</span>
                            <h3>{note.title}</h3>
                          </div>
                          {note.content && <p className="note-content">{note.content}</p>}
                          {note.tags.length > 0 && (
                            <ul className="tag-list" aria-label="Tags">
                              {note.tags.map((tag) => {
                                const color = getTagColor(tag);
                                return (
                                  <li
                                    key={tag}
                                    style={{
                                      borderColor: `${color}55`,
                                      color,
                                      backgroundColor: `${color}16`,
                                    }}
                                  >
                                    {tag}
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                          {relatedNotes.length > 0 && (
                            <div className="related-notes">
                              <p>Connected notes</p>
                              <ul>
                                {relatedNotes.map((relatedNote) => (
                                  <li key={relatedNote._id}>{relatedNote.title}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          <div className="note-actions">
                            <button
                              className="text-button"
                              type="button"
                              onClick={() => {
                                setNoteActionError("");
                                setLinkingId(null);
                                setEditingId(note._id);
                              }}
                              disabled={busyNoteId !== null}
                            >
                              Edit
                            </button>
                            <button
                              className="text-button"
                              type="button"
                              onClick={() => {
                                setNoteActionError("");
                                setEditingId(null);
                                setSelectedLinks(note.links ?? []);
                                setLinkingId(note._id);
                              }}
                              disabled={busyNoteId !== null}
                            >
                              Link notes
                            </button>
                            <button
                              className="text-button delete-button"
                              type="button"
                              onClick={() => handleDelete(note._id)}
                              disabled={busyNoteId !== null}
                            >
                              {busyNoteId === note._id ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </>
                      )}
                    </article>
                  );
                })}
              </div>
            )
          )}
        </section>
      </main>

      {showComposer && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowComposer(false);
        }}>
          <section
            className="composer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="composer-heading"
          >
            <div className="section-heading">
              <span className="section-icon" aria-hidden="true">+</span>
              <div>
                <h2 id="composer-heading">Capture a thought</h2>
                <p>Good ideas deserve a place to grow.</p>
              </div>
              <button
                className="close-composer"
                type="button"
                aria-label="Close note form"
                onClick={() => setShowComposer(false)}
              >
                ×
              </button>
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
        </div>
      )}
      {showPasswordDialog && (
        <ChangePasswordDialog onClose={() => setShowPasswordDialog(false)} />
      )}
    </div>
  );
}

export default App;