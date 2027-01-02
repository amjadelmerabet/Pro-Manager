import pool from "../../db/connection.js";

export default async function getTasksByAssignedTo(assignedTo, workspace) {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks WHERE assigned_to = $1 AND workspace = $2 ORDER BY updated_on DESC",
      [assignedTo, workspace],
    );
    const tasks = result.rows;
    return tasks;
  } catch (error) {
    console.log("Query error: " + error);
  }
}
