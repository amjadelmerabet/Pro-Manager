import pool from "../../db/connection.js";

export default async function getTasksStats(workspace) {
  try {
    const tasksStats = { active: {}, states: {} };
    const activeCount = await pool.query(
      "SELECT active, COUNT(*) FROM tasks WHERE workspace = $1 GROUP BY active",
      [workspace],
    );
    tasksStats.active = activeCount.rows;
    const statesCount = await pool.query(
      "SELECT state, COUNT(*) FROM tasks WHERE workspace = $1 GROUP BY state",
      [workspace],
    );
    tasksStats.states = statesCount.rows;
    return tasksStats;
  } catch (error) {
    console.log(error);
    return { error };
  }
}
