import { describe, expect, it } from "vitest";
import getProjectsByOwnerAPI from "../../api/projects/getProjectsByOwnerAPI";
import loginUserAPI from "../../api/users/loginUserAPI";
import createProjectAPI from "../../api/projects/createProjectAPI";
import getProjectByIdAPI from "../../api/projects/getProjectByIdAPI";
import updateProjectByIdAPI from "../../api/projects/updateProjectByIdAPI";
import deleteProjectByIdAPI from "../../api/projects/deleteProjectByIdAPI";
import logoutUserAPI from "../../api/users/logoutUserAPI";

describe("Projects APIs", async () => {
  const auth = await loginUserAPI(
    import.meta.env.VITE_TEST_USERNAME,
    import.meta.env.VITE_TEST_PASSWORD,
  );
  const accessToken = auth?.token;
  const session = auth?.sessionId;

  it("Get a projects by owner", async () => {
    const projects = await getProjectsByOwnerAPI(
      import.meta.env.VITE_TEST_USER_ID,
      import.meta.env.VITE_WORKSPACE_SYS_ID,
      accessToken,
    );
    expect(projects).toHaveProperty("result");
    expect(projects.result.length).toBeDefined();
  });

  let projectId = "";

  it("Create a new project", async () => {
    const payload = {
      name: "Integration Test",
      description: "Testing the create new project API",
      state: 1,
      deadline: new Date(),
      owner: import.meta.env.VITE_TEST_USER_ID,
      workspace: import.meta.env.VITE_WORKSPACE_SYS_ID,
    };
    const project = await createProjectAPI(payload, accessToken);
    projectId = project?.project_id;
    expect(project).toHaveProperty("message", "Project created successfully");
    expect(project).toHaveProperty("project_id");
  });

  it("Get a project by ID", async () => {
    const project = await getProjectByIdAPI(
      projectId,
      import.meta.env.VITE_WORKSPACE_SYS_ID,
      accessToken,
    );
    expect(project).toHaveProperty("result");
    expect(project.result.length).toBe(1);
  });

  it("Update a project by ID", async () => {
    const updates = { name: "Integration Test Updated" };
    const project = await updateProjectByIdAPI(
      projectId,
      import.meta.env.VITE_WORKSPACE_SYS_ID,
      accessToken,
      updates,
    );
    expect(project).toHaveProperty("message", "Project updated successfully");
  });

  it("Delete a project by ID", async () => {
    const project = await deleteProjectByIdAPI(
      projectId,
      import.meta.env.VITE_WORKSPACE_SYS_ID,
      accessToken,
    );
    expect(project).toHaveProperty("message", "Project deleted successfully");
  });

  const loggedOutUser = await logoutUserAPI(session, accessToken);
});
