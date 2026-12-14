import apiConfig from "../config";

export default async function getTasksByProjectAPI(project, workspace, token) {
  const response = await fetch(
    `${apiConfig.url}:${apiConfig.port}/api/tasks/project/${project}/workspace/${workspace}`,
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
