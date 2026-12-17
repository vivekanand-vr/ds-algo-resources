export const SITE = {
  name: "AlgoQuest",
  tagline: "Learn data structures & algorithms by playing with them.",
  repoUrl: "https://github.com/vivekanand-vr/ds-algo-resources",
  repoBranch: "master",
};

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Prefix a public asset / static JSON path with the deploy base path. */
export function withBase(path: string) {
  return `${BASE_PATH}${path}`;
}

export function githubBlobUrl(repoRelativePath: string) {
  const encoded = repoRelativePath.split("/").map(encodeURIComponent).join("/");
  return `${SITE.repoUrl}/blob/${SITE.repoBranch}/${encoded}`;
}
