import { useState } from "react";
import { MdOutlineRadioButtonChecked } from "react-icons/md";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const PAGE_SIZE = 10;

export default function ProjectsTable({
  userProjects,
  projectStates,
  openProjectPopup,
  userId,
}) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(userProjects.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleProjects = userProjects.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE,
  );
  const truncateDescription = (description, maxWords = 16) => {
    let descWords = description.split(" ").length;
    if (descWords <= maxWords) {
      return description;
    } else {
      let descArr = description.split(" ");
      let newDesc = "";
      for (let i = 0; i < maxWords; i++) {
        newDesc += descArr[i];
        if (i < maxWords - 1) {
          newDesc += " ";
        } else {
          newDesc += " ...";
        }
      }
      return newDesc;
    }
  };

  return (
    <div className="table-panel">
      <div className="table-scroll">
        <table className="projects-table">
          <thead>
            <tr>
              <th className="poppins-medium">Name</th>
              <th className="poppins-medium">State</th>
              <th className="poppins-medium">Owner</th>
              <th className="poppins-medium">Deadline</th>
              <th className="poppins-medium">Description</th>
              <th className="poppins-medium">Updated</th>
              <th className="poppins-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {visibleProjects.map((userProject) => {
              const deadline = new Date(userProject.deadline).toLocaleDateString(
                "fr",
              );
              const updated = new Date(userProject.updated_on).toLocaleDateString(
                "fr",
              );
              const created = new Date(userProject.created_on).toLocaleDateString(
                "fr",
              );
              return (
                <tr
                  key={userProject.project_id}
                  onClick={() => openProjectPopup(userProject.project_id)}
                >
                  <td className="poppins-medium">
                    <div>
                      <span className={projectStates.classes[userProject.state]}>
                        <MdOutlineRadioButtonChecked />
                      </span>
                      {userProject.name}
                    </div>
                  </td>
                  <td>
                    <span
                      className={
                        "poppins-medium " + projectStates.classes[userProject.state]
                      }
                    >
                      {projectStates.labels[userProject.state]}
                    </span>
                  </td>
                  <td>{userProject.owner === userId ? "Me" : ""}</td>
                  <td
                    className={
                      new Date() > new Date(userProject.deadline) &&
                      userProject.state !== 3
                        ? "deadline overdue"
                        : "deadline"
                    }
                  >
                    {deadline}
                  </td>
                  <td className="description">
                    {truncateDescription(userProject.description)}
                  </td>
                  <td>{updated}</td>
                  <td>{created}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {userProjects.length === 0 && (
          <div className="table-empty">No projects to show yet.</div>
        )}
      </div>
      <div className="table-pagination">
        <span>
          {userProjects.length === 0
            ? "No projects"
            : `Showing ${currentPage * PAGE_SIZE + 1}–${Math.min((currentPage + 1) * PAGE_SIZE, userProjects.length)} of ${userProjects.length} projects`}
        </span>
        <div className="pagination-controls">
          <button
            type="button"
            aria-label="Previous projects page"
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
          >
            <FiChevronLeft />
          </button>
          <span>{currentPage + 1} / {pageCount}</span>
          <button
            type="button"
            aria-label="Next projects page"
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
