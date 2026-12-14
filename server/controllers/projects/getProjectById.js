import pool from "../../db/connection.js";

export default async function getProjectById(id, workspace) {
  try {
    const result = await pool.query(
      "SELECT * FROM projects WHERE project_id = $1 AND workspace = $2",
      [id, workspace],
    );
    const project = result.rows;
    return project;
  } catch (error) {
    console.log("Query error: " + error);
  }
}
