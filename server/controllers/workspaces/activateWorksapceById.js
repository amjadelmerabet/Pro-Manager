import pool from "../../db/connection.js";

export default async function activateWorkspaceById(id, user) {
  try {
    const now = new Date();
    const activateWorkspace = await pool.query(
      `UPDATE workspaces SET active = true, updated_on = $1, updated_by = $2 WHERE workspace_id = '${id}'`,
      [now, user],
    );
    return activateWorkspace;
  } catch (error) {
    console.log(error);
    return { error };
  }
}
