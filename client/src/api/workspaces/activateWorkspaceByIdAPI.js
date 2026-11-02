import apiConfig from "../config";

export default async function activateWorkspaceByIdAPI(id, token) {
  const response = await fetch(
    `${apiConfig.url}:${apiConfig.port}/api/workspaces/activate/${id}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  const activatedWorkspace = await response.json();
  return activatedWorkspace;
}
