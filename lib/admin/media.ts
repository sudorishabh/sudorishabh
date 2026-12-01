/*
  Shared by the media library, image fields and the upload action. Images
  live in public/images (and a few subfolders) and are referenced from
  content as '/images/…'. Isomorphic: no server-only imports.
*/

/** '' is public/images itself. */
export const MEDIA_FOLDERS = ['', 'projects', 'logos', 'scraps'] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

/** Stays under typical serverless body limits (Vercel: 4.5 MB). */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** SVG is left out on purpose: served from this origin it could run script. */
export const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/avif';

export const folderDir = (folder: MediaFolder) => (folder ? `public/images/${folder}` : 'public/images');

/** 'public/images/a.webp' → '/images/a.webp' */
export const publicUrl = (repoPath: string) => repoPath.replace(/^public/, '');

/**
 * Where the admin can preview an image. Site paths go through the admin's
 * file route so a fresh upload shows before the next deploy serves it.
 */
export const previewUrl = (value: string) => (value.startsWith('/images/') ? `/admin/media/file?path=${encodeURIComponent(`public${value}`)}` : value);
