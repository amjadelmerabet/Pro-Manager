import pool from "../../db/connection.js";

export default async function getProjectsByOwner(owner, workspace) {
  try {
    const result = await pool.query(
      "SELECT * FROM projects WHERE owner = $1 AND workspace = $2 ORDER BY updated_on DESC",
      [owner, workspace],
    );
    const projects = result.rows;
    return projects;
  } catch (error) {
    console.log("Query error: " + error);
  }
}
