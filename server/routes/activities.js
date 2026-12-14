import { URL } from "url";
import canRead from "../authorization/canRead.js";
import getProjectById from "../controllers/projects/getProjectById.js";
import getTaskById from "../controllers/tasks/getTaskById.js";
import getUserActivities from "../controllers/activities/getUserActivities.js";
import getRecordAudits from "../controllers/audits/getRecordAudits.js";

export async function activitiesRoute(req, res) {
  const { method, url } = req;

  const requestURL = new URL(
    `${process.env.SERVER_IP}:${process.env.SERVER_PORT}${url}`,
  );
  const pathname = requestURL.pathname;

  if (req.user) {
    if (method === "GET") {
      if (url.match(/^\/api\/activities\/project\/.+\/workspace\/.+/)) {
        const { readAllowed, readAllRecords } = await canRead(
          req.user.user_id,
          "activities",
        );
        const pathnameArr = pathname.split("/workspace/");
        const projectId = pathnameArr[0].replace(
          "/api/activities/project/",
          "",
        );
        const workspaceId = pathnameArr[1];
        if (readAllowed) {
          if (readAllRecords) {
            const userActivities = await getUserActivities(
              "project",
              projectId,
            );
            const activities = await Promise.all(
              userActivities.map(async (activity) => {
                const audits = await getRecordAudits(activity.activity_id);
                activity.audits = audits;
                return activity;
              }),
            );
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ result: activities }));
          } else {
            const project = await getProjectById(projectId, workspaceId);
            if (project[0].owner === req.user.user_id) {
              const userActivities = await getUserActivities(
                "project",
                projectId,
              );
              const activities = await Promise.all(
                userActivities.map(async (activity) => {
                  const audits = await getRecordAudits(activity.activity_id);
                  activity.audits = audits;
                  return activity;
                }),
              );
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ result: activities }));
            } else {
              res.writeHead(403, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "User not authorized to access the requested data",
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
      } else if (url.match(/^\/api\/activities\/task\/.+\/workspace\/.+/)) {
        const { readAllowed, readAllRecords } = await canRead(
          req.user.user_id,
          "activities",
        );
        const pathnameArr = pathname.split("/workspace/");
        const taskId = pathnameArr[0].replace("/api/activities/task/", "");
        const workspace = pathnameArr[1];
        if (readAllowed) {
          if (readAllRecords) {
            const userActivities = await getUserActivities("task", taskId);
            const activities = await Promise.all(
              userActivities.map(async (activity) => {
                const audits = await getRecordAudits(activity.activity_id);
                activity.audits = audits;
                return activity;
              }),
            );
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ result: activities }));
          } else {
            const task = await getTaskById(taskId, workspace);
            if (task[0].assigned_to === req.user.user_id) {
              const userActivities = await getUserActivities("task", taskId);
              const activities = await Promise.all(
                userActivities.map(async (activity) => {
                  const audits = await getRecordAudits(activity.activity_id);
                  activity.audits = audits;
                  return activity;
                }),
              );
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ result: activities }));
            } else {
              res.writeHead(403, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "User not allowed to access the requested data",
                }),
              );
            }
          }
        } else {
          res.writeHead(403, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              message: "User is not allowed to access the requested data",
            }),
          );
        }
      }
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
