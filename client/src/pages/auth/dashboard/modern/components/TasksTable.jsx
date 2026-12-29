import { useState } from "react";
import { MdOutlineRadioButtonChecked } from "react-icons/md";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const PAGE_SIZE = 10;

export default function TasksTable({
  userTasks,
  userProjects,
  openTaskPopup,
  taskStates,
  taskPriorities,
  userId,
}) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(userTasks.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleTasks = userTasks.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE,
  );

  return (
    <div className="table-panel">
      <div className="table-scroll">
        <table className="tasks-table">
          <thead>
            <tr>
              <th className="poppins-medium">Name</th>
              <th className="poppins-medium">State</th>
              <th className="poppins-medium">Priority</th>
              <th className="poppins-medium">Assigned to</th>
              <th className="poppins-medium">Project</th>
              <th className="poppins-medium">Updated</th>
              <th className="poppins-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {visibleTasks.map((userTask) => {
              const updated = new Date(userTask.updated_on).toLocaleString("fr");
              const created = new Date(userTask.created_on).toLocaleString("fr");
              const project = userProjects.find(
                (item) => item.project_id === userTask.project,
              );
              return (
                <tr
                  key={userTask.task_id}
                  onClick={() => openTaskPopup(userTask.task_id)}
                >
                  <td className="name poppins-medium">
                    <div>
                      <span className={taskStates.classes[userTask.state]}>
                        <MdOutlineRadioButtonChecked />
                      </span>
                      {userTask.name}
                    </div>
                  </td>
                  <td>
                    <span
                      className={
                        "poppins-medium " + taskStates.classes[userTask.state]
                      }
                    >
                      {taskStates.labels[userTask.state]}
                    </span>
                  </td>
                  <td>{taskPriorities.labels[userTask.priority]}</td>
                  <td>{userTask.assigned_to === userId ? "Me" : ""}</td>
                  <td className="parent-project">
                    {project ? project.name : "N.A."}
                  </td>
                  <td>{updated}</td>
                  <td>{created}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {userTasks.length === 0 && (
          <div className="table-empty">No tasks to show yet.</div>
        )}
      </div>
      <div className="table-pagination">
        <span>
          {userTasks.length === 0
            ? "No tasks"
            : `Showing ${currentPage * PAGE_SIZE + 1}–${Math.min((currentPage + 1) * PAGE_SIZE, userTasks.length)} of ${userTasks.length} tasks`}
        </span>
        <div className="pagination-controls">
          <button
            type="button"
            aria-label="Previous tasks page"
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
          >
            <FiChevronLeft />
          </button>
          <span>{currentPage + 1} / {pageCount}</span>
          <button
            type="button"
            aria-label="Next tasks page"
            disabled={currentPage >= pageCount - 1}
            onClick={() => setPage(currentPage + 1)}
          >
            <FiChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
