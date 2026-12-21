import pool from "../../db/connection.js";

export default async function projectsStats(workspace) {
  try {
    let projectsStats = {
      active: {},
      states: {},
      overdue: 0,
    };
    const activeCount = await pool.query(
      "SELECT active, COUNT(*) FROM projects WHERE workspace = $1 GROUP BY active",
      [workspace],
    );
    projectsStats.active = activeCount.rows;
    const statesCount = await pool.query(
      "SELECT state, COUNT(*) FROM projects WHERE workspace = $1 GROUP BY state",
      [workspace],
    );
    projectsStats.states = statesCount.rows;
    const overdueCount = await pool.query(
      "SELECT COUNT(*) FROM projects WHERE workspace = $1 AND deadline < now()",
      [workspace],
    );
    projectsStats.overdue = overdueCount.rows;
    return projectsStats;
  } catch (error) {
    console.log(error);
    return { error };
  }
}
