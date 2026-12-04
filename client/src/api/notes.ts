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