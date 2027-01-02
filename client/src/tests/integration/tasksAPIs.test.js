import { describe, expect, it } from "vitest";
import loginUserAPI from "../../api/users/loginUserAPI";
import getTasksByAssignedToAPI from "../../api/tasks/getTasksByAssignedToAPI";
import createTaskAPI from "../../api/tasks/createTaskAPI";
import getTaskByIdAPI from "../../api/tasks/getTaskByIdAPI";
import updateTaskByIdAPI from "../../api/tasks/updateTaskByIdAPI";
import deleteTaskByIdAPI from "../../api/tasks/deleteTaskByIdAPI";
import logoutUserAPI from "../../api/users/logoutUserAPI";

describe("Tasks APIs", async () => {
  const auth = await loginUserAPI(
    import.meta.env.VITE_TEST_USERNAME,
    import.meta.env.VITE_TEST_PASSWORD,
  );
  const accessToken = auth?.token;
  const session = auth?.sessionId;

  it("Get a tasks by assigned to", async () => {
    const tasks = await getTasksByAssignedToAPI(
      auth.userId,
      import.meta.env.VITE_WORKSPACE_SYS_ID,
      accessToken,
    );
    expect(tasks).toHaveProperty("result");
    expect(tasks.result.length).toBeDefined();
  });

  let taskId = "";

  it("Create a new task", async () => {
    const payload = {
      name: "Integration Test",
      short_description: "This is just a an integration test",
      description: "Testing the create new task API",
      assigned_to: import.meta.env.VITE_TEST_USER_ID,
      state: 1,
      priority: 2,
      workspace: import.meta.env.VITE_WORKSPACE_SYS_ID,
    };
    const task = await createTaskAPI(payload, accessToken);
    taskId = task.task_id;
    expect(task).toHaveProperty("message", "Task created successfully");
    expect(task).toHaveProperty("task_id");
  });

  it("Get a task by ID", async () => {
    const task = await getTaskByIdAPI(
      taskId,
      import.meta.env.VITE_WORKSPACE_SYS_ID,
      accessToken,
    );
    expect(task).toHaveProperty("result");
    expect(task.result.length).toBe(1);
  });

  it("Update a task by ID", async () => {
    const updates = { name: "Integration Test Updated" };
    const task = await updateTaskByIdAPI(
      taskId,
      import.meta.env.VITE_WORKSPACE_SYS_ID,
      accessToken,
      updates,
    );
    expect(task).toHaveProperty("message", "Task updated successfully");
  });

  it("Delete a task by ID", async () => {
    const task = await deleteTaskByIdAPI(
      taskId,
      import.meta.env.VITE_WORKSPACE_SYS_ID,
      accessToken,
    );
    expect(task).toHaveProperty("message", "Task deleted successfully");
  });

  const loggedoutUser = await logoutUserAPI(session, accessToken);
});
