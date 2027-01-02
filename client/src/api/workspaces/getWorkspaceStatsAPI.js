import apiConfig from "../config";

export default async function getWorkspaceStatsAPI(workspace, token) {
  const response = await fetch(
    `${apiConfig.url}:${apiConfig.port}/api/workspaces/stats/${workspace}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  const workspaceStats = await response.json();
  return workspaceStats;
}
