import axios from "axios";
import type { Note } from "../types/note";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

export async function getNotes(): Promise<Note[]> {
  const res = await api.get<Note[]>("/notes");
  return res.data;
}

export async function createNote(
  input: Pick<Note, "title" | "content" | "tags">
): Promise<Note> {
  const res = await api.post<Note>("/notes", input);
  return res.data;
}

export async function updateNote(
  noteId: string,
  input: Pick<Note, "title" | "content" | "tags">
): Promise<Note> {
  const res = await api.patch<Note>(`/notes/${noteId}`, input);
  return res.data;
}

export async function deleteNote(noteId: string): Promise<void> {
  await api.delete(`/notes/${noteId}`);
}

export async function updateNoteLinks(
  noteId: string,
  links: string[]
): Promise<Note> {
  const res = await api.patch<Note>(`/notes/${noteId}/links`, { links });
  return res.data;
}