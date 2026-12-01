import pool from "../../db/connection.js";

export default async function deactivateWorkspaceById(id, user) {
  try {
    const now = new Date();
    const deactivateWorkspace = await pool.query(
      `UPDATE workspaces SET active = false, updated_on = $1, updated_by = $2 WHERE workspace_id = '${id}'`,
      [now, user],
    );
    return deactivateWorkspace;
  } catch (error) {
    console.log(error);
    return { error };
  }
}
