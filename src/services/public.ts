import axios from 'axios';

/**
 * The public read of published pages: no sign-in, no token. looma-service serves
 * what is live at `/content/pages`, so a page published in the editor shows up
 * here under /p/<slug> without any change to this app.
 */
const client = axios.create({ baseURL: import.meta.env.VITE_API_GATEWAY_HOST });
/** The signed-in person's own pages: the session cookies go along. */
const mine = axios.create({
  baseURL: import.meta.env.VITE_API_GATEWAY_HOST,
  withCredentials: true,
});

export interface PublicPageSummary {
  slug: string;
  title: string;
}

export interface PublicPage {
  uid: string;
  /** Who last edited the page and when (ISO), straight from GitHub history. */
  updatedBy?: string | null;
  updatedAt?: string | null;
  data: { title: string; body: string; layout?: string; people?: unknown } & Record<
    string,
    unknown
  >;
}

export async function listPublicPages(): Promise<PublicPageSummary[]> {
  const { data } = await client.get<{ pages: PublicPageSummary[] }>('/content/pages');
  return data.pages;
}

/** The live page, or null when there is none with that name. */
export async function getPublicPage(slug: string): Promise<PublicPage | null> {
  try {
    const { data } = await client.get<PublicPage>(`/content/pages/${encodeURIComponent(slug)}`);
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

export async function listMyPages(): Promise<PublicPageSummary[]> {
  const { data } = await mine.get<{ pages: PublicPageSummary[] }>('/content/me/pages');
  return data.pages;
}

export async function getMyPage(slug: string): Promise<PublicPage | null> {
  try {
    const { data } = await mine.get<PublicPage>(`/content/me/pages/${encodeURIComponent(slug)}`);
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

/** A person's published page, for anyone with the link. No session needed. */
export async function getUserPage(username: string, slug: string): Promise<PublicPage | null> {
  try {
    const { data } = await client.get<PublicPage>(
      `/content/users/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`,
    );
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}
