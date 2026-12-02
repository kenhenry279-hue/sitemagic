export type Project = {
  id: string;
  name: string;
  prompt: string;
  html: string;
  updatedAt: string;
};

export type GenerateResponse = { html: string; name?: string; message?: string };