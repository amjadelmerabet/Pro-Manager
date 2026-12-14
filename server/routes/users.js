import getUsers from "../controllers/users/getUsers.js";
import getUserById from "../controllers/users/getUserById.js";
import getUserByUsername from "../controllers/users/getUserByUsername.js";
import loginUser from "../controllers/users/loginUser.js";
import createUser from "../controllers/users/createUser.js";
import updateUser from "../controllers/users/updateUser.js";
import deleteUser from "../controllers/users/deleteUser.js";

import dotenv from "dotenv";

dotenv.config();

import { URL } from "url";
import canRead from "../authorization/canRead.js";
import getRoleByName from "../controllers/roles/getRoleByName.js";
import createUserRole from "../controllers/userRoles/createUserRole.js";
import getSessionById from "../controllers/sessions/getSessionById.js";
import deleteSession from "../controllers/sessions/deleteSession.js";

export async function usersRoute(req, res) {
  const { method, url } = req;

  const requestURL = new URL(
    `${process.env.SERVER_IP}:${process.env.SERVER_PORT}${url}`,
  );
  const pathname = requestURL.pathname;

  if (req.user) {
    if (method === "GET") {
      const { readAllowed, readAllRecords } = await canRead(
        req.user.user_id,
        "users",
      );
      if (readAllowed) {
        if (url === "/api/users") {
          res.writeHead(200, { "Content-Type": "application/json" });
          let users = [];
          if (readAllRecords) {
            users = await getUsers();
          } else {
            users = await getUserById(req.user.user_id);
          }
          res.end(JSON.stringify({ result: users }));
        } else if (url.match(/^\/api\/users\/id\/.+/)) {
          const userId = pathname.replace("/api/users/id/", "");
          let allowedToRead = false;
          if (readAllRecords) {
            allowedToRead = true;
          } else {
            if (req.user.user_id === userId) {
              allowedToRead = true;
            }
          }
          if (allowedToRead) {
            const user = await getUserById(userId);
            if (user.length > 0) {
              res.writeHead(200, { "Content-Type": "application/json b" });
              res.end(JSON.stringify({ result: user }));
            } else {
              res.writeHead(404, { "Content-Type": "application/json b" });
              res.end(
                JSON.stringify({
                  message: "No user found with id: " + userId,
                }),
              );
            }
          } else {
            res.writeHead(403, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                message: "User not authorized to access the requested data",
              }),
            );
          }
        } else if (url.match(/^\/api\/users\/username\/.*/)) {
          const username = pathname.replace("/api/users/username/", "");
          const loggedInUser = await getUserById(req.user.user_id);
          let allowedToRead = false;
          if (readAllRecords) {
            allowedToRead = true;
          } else {
            if (loggedInUser[0].username === username) {
              allowedToRead = true;
            }
          }
          if (allowedToRead) {
            const user = await getUserByUsername(username);
            if (user.length > 0) {
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ result: user }));
            } else {
              res.writeHead(404, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "No user found with username: " + username,
                }),
              );
            }
          } else {
            res.writeHead(403, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                message: "User not authorized to access the requested data",
              }),
            );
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
            message: "User not authorized to access the requested data",
          }),
        );
      }
    } else if (method === "POST") {
      if (url.startsWith("/api/users/auth/logout/")) {
        const sessionId = url.replace("/api/users/auth/logout/", "");
        const session = await getSessionById(sessionId);
        if (session.length > 0) {
          if (req.user.user_id === session[0].session_for_user) {
            const deletedSession = await deleteSession(sessionId);
            if (deletedSession.error) {
              res.writeHead(500, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  message:
                    "Error occured while trying to delete a user session",
                  error: deletedSession.error,
                }),
              );
            } else {
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({ message: "User logged out successfully" }),
              );
            }
          } else {
            res.writeHead(403, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({ message: "User not allowed to do this action" }),
            );
          }
        } else {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "Session was not found" }));
        }
      } else {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            message: "The endpoint that you are trying to reach doesn't exist",
          }),
        );
      }
    } else if (method === "PATCH") {
      if (url.match(/^\/api\/users\/update\/.+/)) {
        let body = "";
        req.on("data", (chunk) => {
          body += chunk;
        });
        req.on("end", async () => {
          const username = url.replace("/api/users/update/", "");
          if (body === "") {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ message: "No updates" }));
          } else {
            const updates = JSON.parse(body);
            if (updates.user_id) {
              res.writeHead(400, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ message: "Update not allowed" }));
            }
            const updatedUser = await updateUser(username, updates);
            if (updatedUser.status === "success") {
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ message: "User has been updated" }));
            } else {
              if (updatedUser.message === "No updates") {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: updatedUser.message }));
              } else {
                if (updatedUser.message === "404 User not found") {
                  res.writeHead(404, { "Content-Type": "application/json" });
                  res.end(JSON.stringify({ message: updatedUser.message }));
                } else {
                  res.writeHead(500, { "Content-Type": "application/json" });
                  res.end(
                    JSON.stringify({
                      message: "There was an error while updating the user",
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
            message: "The endpoint that you are trying to reach doesn't exist",
          }),
        );
      }
    } else if (method === "DELETE") {
      if (url.match(/^\/api\/users\/delete\/.+/)) {
        res.writeHead(200, { "Content-Type": "application/json" });
        const username = pathname.replace("/api/users/delete/", "");
        const deletedUser = await deleteUser(username);
        res.end(JSON.stringify({ message: "User deleted successfully" }));
      } else {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            message: "The endpoint that you are trying to reach doesn't exist",
          }),
        );
      }
    } else {
      res.writeHead(405);
      res.end(JSON.stringify({ messsage: "Method Not Allowed" }));
    }
  } else {
    if (method === "POST" && url === "/api/users/auth/login") {
      // console.log("A user is trying to login");
      let body = "";
      req.on("data", (chunk) => {
        body += chunk.toString();
      });
      req.on("end", async () => {
        const bodyObject = JSON.parse(body);
        if (bodyObject.username && bodyObject.password) {
          const auth = await loginUser(
            bodyObject.username,
            bodyObject.password,
          );
          if (auth.status === "success") {
            const user = await getUserByUsername(bodyObject.username);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                authenticated: true,
                message: auth.message,
                token: auth.token,
                refresh: auth.refresh,
                sessionId: auth.sessionId,
                sessionNumber: auth.sessionNumber,
                session: auth.session,
                name: user[0].name,
                userId: user[0].user_id,
              }),
            );
            // console.log("User successfully authenticated");
          } else if (auth.message === "User not authenticated") {
            res.writeHead(401, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({ authenticated: false, message: auth.message }),
            );
          } else {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({ authenticated: false, message: auth.message }),
            );
            // console.log("User failed to authenticate or doesn't exist");
          }
        } else {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              authenticated: false,
              message: "Credentials are missing",
            }),
          );
        }
      });
    } else if (method === "POST" && url === "/api/users/new") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk.toString();
      });
      req.on("end", async () => {
        const bodyObject = JSON.parse(body);
        if (
          !bodyObject.first_name ||
          !bodyObject.last_name ||
          !bodyObject.name ||
          !bodyObject.username ||
          !bodyObject.email ||
          !bodyObject.password
        ) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({ message: "Necessary user data is missing" }),
          );
        } else {
          const {
            first_name,
            last_name,
            name,
            username,
            email,
            password,
            updated_by,
            created_by,
          } = bodyObject;
          const newUser = await createUser(
            first_name,
            last_name,
            name,
            username,
            email,
            password,
            updated_by,
            created_by,
          );
          if (newUser.error) {
            res.writeHead(500, { "Content-Type": "application/json" });
            if (newUser.error.detail.match(/^Key(.*)=(.*) already exists./)) {
              if (newUser.error.detail.includes("username")) {
                res.end(
                  JSON.stringify({
                    error: "A user with the same username already exists.",
                  }),
                );
              } else if (newUser.error.detail.includes("email")) {
                res.end(
                  JSON.stringify({
                    error: "A user with the same email already exitts.",
                  }),
                );
              } else {
                res.end(JSON.stringify({ error: "Duplicate record detected" }));
              }
            } else {
              res.end(JSON.stringify({ error: newUser.error }));
            }
          } else {
            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                message: "User has been created",
              }),
            );
            const userId = newUser.rows[0].user_id;
            const basicRoles = [
              process.env.BASIC_APP_ROLE,
              process.env.BASIC_PROJECTS_ROLE,
              process.env.BASIC_TASKS_ROLE,
              process.env.BASIC_USERS_ROLE,
              process.env.BASIC_TOKENS_ROLE,
              process.env.BASIC_ACTIVITIES_ROLE,
              process.env.BASIC_COMMENTS_ROLE,
              process.env.BASIC_WORKSPACES_ROLE
            ];
            basicRoles.forEach(async (basicRole) => {
              const role = await getRoleByName(basicRole);
              if (!role.error) {
                const userRole = await createUserRole(userId, role[0].role_id);
                if (userRole.error) {
                  console.log(userRole.error);
                }
              }
            });
          }
        }
      });
    } else if (method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    } else {
      res.writeHead(401, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ messsage: "User not authenticated" }));
    }
  }
}
