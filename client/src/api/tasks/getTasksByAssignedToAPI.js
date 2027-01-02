import apiConfig from "../config";

export default async function getTasksByAssignedToAPI(
  assignedTo,
  workspace,
  token,
) {
  const response = await fetch(
    `${apiConfig.url}:${apiConfig.port}/api/tasks/assigned-to/${assignedTo}/workspace/${workspace}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  const tasks = await response.json();
  return tasks;
}
