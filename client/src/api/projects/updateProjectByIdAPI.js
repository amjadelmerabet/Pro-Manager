import apiConfig from "../config";

export default async function updateProjectByIdAPI(
  id,
  workspace,
  token,
  updates,
) {
  const response = await fetch(
    `${apiConfig.url}:${apiConfig.port}/api/projects/update/${id}/workspace/${workspace}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    },
  );
  const project = await response.json();
  return project;
}
