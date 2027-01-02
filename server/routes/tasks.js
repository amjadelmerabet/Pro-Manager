import getTasks from "../controllers/tasks/getTasks.js";
import createTask from "../controllers/tasks/createTask.js";
import getTaskById from "../controllers/tasks/getTaskById.js";
import updateTask from "../controllers/tasks/updateTask.js";
import deleteTask from "../controllers/tasks/deleteTask.js";

import { URL } from "url";
import dotenv from "dotenv";
import getTasksByAssignedTo from "../controllers/tasks/getTasksByAssignedTo.js";
import getTasksByProject from "../controllers/tasks/getTasksByProject.js";
import canRead from "../authorization/canRead.js";
import getProjectById from "../controllers/projects/getProjectById.js";
import canCreate from "../authorization/canCreate.js";
import canEdit from "../authorization/canEdit.js";
import canDelete from "../authorization/canDelete.js";
import createActivity from "../controllers/activities/createActivity.js";
import createAudit from "../controllers/audits/createAudit.js";

dotenv.config();

export async function tasksRoute(req, res) {
  const { method, url } = req;

  const requestURL = new URL(
    `${process.env.SERVER_IP}:${process.env.SERVER_PORT}${url}`,
  );
  const pathname = requestURL.pathname;

  if (req.user) {
    if (method === "GET") {
      const { readAllowed, readAllRecords } = await canRead(
        req.user.user_id,
        "tasks",
      );
      if (readAllowed) {
        if (url.match(/\/api\/tasks\/workspace\/.+/)) {
          const workspaceId = pathname.replace("/api/tasks/workspace/", "");
          res.writeHead(200, { "Content-Type": "application/json" });
          let tasks = [];
          if (readAllRecords) {
            tasks = await getTasks();
          } else {
            tasks = await getTasksByAssignedTo(req.user.user_id, workspaceId);
          }
          res.end(JSON.stringify({ result: tasks }));
        } else {
          if (url.match(/^\/api\/tasks\/id\/.+\/workspace\/.+/)) {
            const pathnameArr = pathname.split("/workspace/");
            const taskId = pathnameArr[0].replace("/api/tasks/id/", "");
            const workspace = pathnameArr[1];
            const task = await getTaskById(taskId, workspace);
            let allowedToRead = false;
            let taskNodeFound = false;
            if (readAllRecords) {
              allowedToRead = true;
            } else if (task.length > 0) {
              if (task[0].assigned_to === req.user.user_id) {
                allowedToRead = true;
              }
            } else {
              taskNodeFound = true;
              res.writeHead(404, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "No task was found with id: " + taskId,
                }),
              );
            }
            if (allowedToRead) {
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ result: task }));
            } else if (!taskNodeFound) {
              res.writeHead(403, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "User not authorized to access the requested data",
                }),
              );
            }
          } else if (
            url.match(/^\/api\/tasks\/assigned-to\/.+\/workspace\/.+/)
          ) {
            const pathnameArr = pathname.split("/workspace/");
            const assignedTo = pathnameArr[0].replace(
              "/api/tasks/assigned-to/",
              "",
            );
            const workspace = pathnameArr[1];
            let allowedToRead = false;
            if (readAllRecords) {
              allowedToRead = true;
            } else if (assignedTo === req.user.user_id) {
              allowedToRead = true;
            }
            if (allowedToRead) {
              res.writeHead(200, { "Content-Type": "application/json" });
              const tasks = await getTasksByAssignedTo(assignedTo, workspace);
              res.end(JSON.stringify({ result: tasks }));
            } else {
              res.writeHead(403, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "User not authorized to access the requested data",
                }),
              );
            }
          } else if (url.match(/^\/api\/tasks\/project\/.+\/workspace\/.+/)) {
            const pathnameArr = pathname.split("/workspace/");
            const project = pathnameArr[0].replace("/api/tasks/project/", "");
            const workspace = pathnameArr[1];
            const projectData = await getProjectById(project, workspace);
            let allowedToRead = false;
            if (projectData.length > 0) {
              if (readAllRecords) {
                allowedToRead = true;
              } else {
                if (projectData[0].owner === req.user.user_id) {
                  allowedToRead = true;
                } else {
                  res.writeHead(403, { "Content-Type": "application/json" });
                  res.end(
                    JSON.stringify({
                      message:
                        "User not authorized to access the requested data",
                    }),
                  );
                }
              }
            } else {
              res.writeHead(404, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "No project exist with id: " + project,
                }),
              );
            }
            if (allowedToRead) {
              res.writeHead(200, { "Content-Type": "application/json" });
              const tasks = await getTasksByProject(project);
              res.end(JSON.stringify({ result: tasks }));
            }
          } else {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                message:
                  "The endpoint that you are trying to reach doesn't exist",
              }),
            );
          }
        }
      } else {
        res.writeHead(403, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            message: "User not authorized to access the requested data",
          }),
        );
      }
    } else if (method === "POST") {
      const { createAllowed, createAllRecords } = await canCreate(
        req.user.user_id,
        "tasks",
      );
      if (createAllowed) {
        if (url === "/api/tasks/new") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          });
          req.on("end", async () => {
            if (body === "") {
              res.writeHead(400, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ message: "No data" }));
            } else {
              const newTaskFields = JSON.parse(body);
              if (Object.keys(newTaskFields).length === 0) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "No data" }));
              } else {
                const { name, short_description, assigned_to, workspace } =
                  newTaskFields;
                if (!name || !short_description || !assigned_to || !workspace) {
                  res.writeHead(400, { "Content-Type": "application/json" });
                  res.end(
                    JSON.stringify({ message: "Necessary data is missing" }),
                  );
                } else {
                  let allowedToCreate = false;
                  if (createAllRecords) {
                    allowedToCreate = true;
                  } else {
                    if (assigned_to === req.user.user_id) {
                      allowedToCreate = true;
                    }
                  }
                  if (allowedToCreate) {
                    const newTask = await createTask(newTaskFields);
                    if (!newTask.error) {
                      const taskId = newTask?.rows[0].task_id;
                      res.writeHead(201, {
                        "Content-Type": "application/json",
                      });
                      res.end(
                        JSON.stringify({
                          message: "Task created successfully",
                          task_id: taskId,
                        }),
                      );
                      const newActivity = await createActivity(
                        "insert",
                        req.user.user_id,
                        "task",
                        taskId,
                      );
                      if (!newActivity.error) {
                        const activityId = newActivity?.rows[0].activity_id;
                        await Promise.all(
                          Object.entries({ ...newTaskFields, state: 1 }).map(
                            async (field) => {
                              if (
                                field[0] !== "updated_by" &&
                                field[0] !== "created_by"
                              ) {
                                const newAudit = await createAudit(
                                  "insert",
                                  activityId,
                                  "",
                                  req.user.user_id,
                                  "task",
                                  taskId,
                                  field[0],
                                  field[1],
                                );
                              }
                            },
                          ),
                        );
                      }
                    } else {
                      if (newTask.errorMessage === "Bad Request") {
                        res.writeHead(400, {
                          "Content-Type": "application/json",
                        });
                      } else {
                        res.writeHead(500, {
                          "Content-Type": "application/json",
                        });
                      }
                      res.end(
                        JSON.stringify({
                          message:
                            "There was an error while creating a new task",
                          error: newTask.error,
                        }),
                      );
                    }
                  } else {
                    res.writeHead(403, { "Content-Type": "application/json" });
                    res.end(
                      JSON.stringify({
                        message:
                          "User not authorized to create tasks for other users",
                      }),
                    );
                  }
                }
              }
            }
          });
        } else {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              message:
                "The endpoint that you are trying to reach doesn't exist",
            }),
          );
        }
      } else {
        res.writeHead(403, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({ message: "User not authorized to create tasks" }),
        );
      }
    } else if (method === "PATCH") {
      const { editAllowed, editAllRecords } = await canEdit(
        req.user.user_id,
        "tasks",
      );
      if (editAllowed) {
        if (url.match(/^\/api\/tasks\/update\/.+\/workspace\/.+/)) {
          const pathnameArr = pathname.split("/workspace/");
          const taskId = pathnameArr[0].replace("/api/tasks/update/", "");
          const workspace = pathnameArr[1];
          const task = await getTaskById(taskId, workspace);
          if (task.length > 0) {
            let allowedToEdit = false;
            if (editAllRecords) {
              allowedToEdit = true;
            } else {
              if (task[0].assigned_to === req.user.user_id) {
                allowedToEdit = true;
              }
            }
            if (allowedToEdit) {
              let body = "";
              req.on("data", (chunk) => {
                body += chunk;
              });
              req.on("end", async () => {
                if (body === "") {
                  res.writeHead(400, { "Content-Type": "application/json" });
                  res.end(JSON.stringify({ message: "No updates" }));
                } else {
                  const updates = JSON.parse(body);
                  if (Object.keys(updates).length === 0) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ message: "No updates" }));
                  } else {
                    if (updates.task_id) {
                      res.writeHead(400, {
                        "Content-Type": "application/json",
                      });
                      res.end(
                        JSON.stringify({ message: "Update not allowed" }),
                      );
                    } else {
                      const updatedTask = await updateTask(taskId, updates);
                      if (!updatedTask.error) {
                        res.writeHead(200, {
                          "Content-Type": "application/json",
                        });
                        const newActivity = await createActivity(
                          "update",
                          req.user.user_id,
                          "task",
                          taskId,
                        );
                        if (!newActivity.error) {
                          const activityId = newActivity?.rows[0].activity_id;
                          await Promise.all(
                            Object.entries(updates).map(async (field) => {
                              if (
                                field[0] !== "updated_by" &&
                                field[0] !== "created_by"
                              ) {
                                const newAudit = await createAudit(
                                  "update",
                                  activityId,
                                  "",
                                  req.user.user_id,
                                  "task",
                                  taskId,
                                  field[0],
                                  field[1],
                                );
                              }
                            }),
                          );
                        } else {
                          console.log(newActivity.error);
                        }
                        res.end(
                          JSON.stringify({
                            message: "Task updated successfully",
                          }),
                        );
                      } else {
                        if (updatedTask.errorMessage === "Bad Request") {
                          res.writeHead(400, {
                            "Content-Type": "application/json",
                          });
                        } else {
                          res.writeHead(500, {
                            "Content-Type": "application/json",
                          });
                        }
                        res.end(
                          JSON.stringify({
                            message: "There was an error while updating a task",
                            error: updatedTask.error,
                          }),
                        );
                      }
                    }
                  }
                }
              });
            } else {
              res.writeHead(403, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "User not authorized to update this record",
                }),
              );
            }
          } else {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ message: "Task not found" }));
          }
        } else {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              message:
                "The endpoint that you are trying to reach doesn't exist",
            }),
          );
        }
      } else {
        res.writeHead(403, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            message: "User not authorized to update this record",
          }),
        );
      }
    } else if (method === "DELETE") {
      const { deleteAllowed, deleteAllRecords } = await canDelete(
        req.user.user_id,
        "tasks",
      );
      if (deleteAllowed) {
        if (url.match(/^\/api\/tasks\/delete\/.+\/workspace\/.+/)) {
          const pathnameArr = pathname.split("/workspace/");
          const taskId = pathnameArr[0].replace("/api/tasks/delete/", "");
          const workspace = pathnameArr[1];
          const task = await getTaskById(taskId, workspace);
          if (task.length > 0) {
            let allowedToDelete = false;
            if (deleteAllRecords) {
              allowedToDelete = true;
            } else {
              if (task[0].assigned_to === req.user.user_id) {
                allowedToDelete = true;
              }
            }
            if (allowedToDelete) {
              const deletedTask = await deleteTask(taskId);
              if (!deletedTask.error) {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(
                  JSON.stringify({ message: "Task deleted successfully" }),
                );
              } else {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(
                  JSON.stringify({
                    message: "There was an error while deleting a task",
                    error: deletedTask.error,
                  }),
                );
              }
            }
          } else {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ message: "Task not found" }));
          }
        } else {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              message:
                "The endpoint that you are trying to reach doesn't exist",
            }),
          );
        }
      } else {
        res.writeHead(403, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            message: "User not authorized to update this record",
          }),
        );
      }
    } else {
      res.writeHead(405);
      res.end(JSON.stringify({ messsage: "Method Not Allowed" }));
    }
  } else if (method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  } else {
    res.writeHead(401);
    res.end(JSON.stringify({ messsage: "User not authenticated" }));
  }
}
