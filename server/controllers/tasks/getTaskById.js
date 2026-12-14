import pool from "../../db/connection.js";

export default async function getTaskById(id, workspace) {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks WHERE task_id = $1 AND workspace = $2",
      [id, workspace],
    );
    const task = result.rows;
    return task;
  } catch (error) {
    console.log("Query error: " + error);
  }
}
