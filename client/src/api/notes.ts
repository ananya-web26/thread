import axios from "axios";
import type { Note } from "../types/note";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

export async function getNotes(): Promise<Note[]> {
  const res = await api.get("/notes");
  return res.data;
}