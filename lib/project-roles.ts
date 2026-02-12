export type ProjectRoleKey = "owner" | "maintainer" | "contributor" | "viewer";

export const PROJECT_ROLE_LABELS: Record<ProjectRoleKey, string> = {
  owner: "Owner",
  maintainer: "Maintainer",
  contributor: "Contributor",
  viewer: "Viewer",
};

export const DEFAULT_PROJECT_ROLE_KEY: ProjectRoleKey = "contributor";

export type ProjectRoleOption = { key: ProjectRoleKey; label: string };

export const PROJECT_ROLE_OPTIONS: ProjectRoleOption[] = [
  { key: "owner", label: PROJECT_ROLE_LABELS.owner },
  { key: "maintainer", label: PROJECT_ROLE_LABELS.maintainer },
  { key: "contributor", label: PROJECT_ROLE_LABELS.contributor },
  { key: "viewer", label: PROJECT_ROLE_LABELS.viewer },
];
