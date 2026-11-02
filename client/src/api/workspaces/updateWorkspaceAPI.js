import apiConfig from "../config";

export default async function updateWorkspaceAPI(id, updates, token) {
  const response = await fetch(
    `${apiConfig.url}:${apiConfig.port}/api/workspaces/update/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    },
  );
  const updatedWorkspace = await response.json();
  return updatedWorkspace;
}
