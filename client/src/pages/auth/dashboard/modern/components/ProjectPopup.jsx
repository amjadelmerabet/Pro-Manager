import { MdOutlineRadioButtonChecked } from "react-icons/md";
import updatedMessageUtil from "../../../../../utils/updatedMessageUtil";

export default function ProjectPopup({
  projectPopupVisible,
  projectStates,
  popupProject,
  userId,
  projectUpdates,
  updateProjectDescription,
  userTasks,
  taskStates,
  taskPriorities,
  updateProjectState,
  deleteProjectFn,
  saveUpdates,
  closeProjectPopup,
}) {
  const projectTasks = userTasks.filter(
    (task) => task.project === popupProject.project_id,
  );

  return (
    <div
      className={"project-popup" + (projectPopupVisible ? " visible" : "")}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-popup-title"
    >
      <div className="project-header">
        <div
          className={
            "project-state poppins-semibold " +
            projectStates.classes[popupProject.state]
          }
        >
          {projectStates.labels[popupProject.state]}
        </div>
        <h3 id="project-popup-title" className="project-name poppins-semibold">
          {popupProject.name}
        </h3>
      </div>
      <div className="project-info">
        <div>
          <div className="owner">
            Owned by {popupProject.owner === userId ? "Me" : ""}
          </div>
          <div className="deadline">
            Deadline{" "}
            <span
              className={
                new Date() > new Date(popupProject.deadline) &&
                popupProject.state !== 3
                  ? "overdue"
                  : ""
              }
            >
              {new Date(popupProject.deadline).toLocaleDateString("fr")}
            </span>
          </div>
        </div>
        <div className="updated">
          Updated {updatedMessageUtil(new Date(popupProject.updated_on))}
        </div>
      </div>
      <div className="project-details">
        <div className="description-label poppins-medium">Description</div>
        <textarea
          id="project-popup-description"
          className="description poppins-regular"
          value={projectUpdates.description}
          onChange={(e) => updateProjectDescription(e.target.value)}
        />
      </div>
      <div className="project-tasks">
        <div className="project-tasks-heading">
          <h3 className="title">Tasks in this project</h3>
          <span>{projectTasks.length}</span>
        </div>
        {projectTasks.length > 0 ? (
          <div className="project-task-list">
            {projectTasks.map((task) => {
              const stateClass = taskStates.classes[task.state];
              const priorityClass = taskPriorities.classes[task.priority];
              const updated = new Date(task.updated_on).toLocaleDateString(
                "fr",
              );
              const created = new Date(task.created_on).toLocaleDateString(
                "fr",
              );
              return (
                <article className="project-task-card" key={task.task_id}>
                  <div className="project-task-card-top">
                    <div className="project-task-name">
                      <span className={`project-task-mark ${stateClass}`}>
                        <MdOutlineRadioButtonChecked aria-hidden="true" />
                      </span>
                      <strong>{task.name}</strong>
                    </div>
                    <div className="project-task-tags">
                      <span className={`task-state ${stateClass}`}>
                        {taskStates.labels[task.state]}
                      </span>
                      <span className={`task-priority ${priorityClass}`}>
                        {taskPriorities.labels[task.priority]}
                      </span>
                    </div>
                  </div>
                  <div className="project-task-meta">
                    <span>
                      <small>Assigned to</small>
                      <strong>
                        {task.assigned_to === userId ? "Me" : "Unassigned"}
                      </strong>
                    </span>
                    <span>
                      <small>Updated</small>
                      <strong>
                        {updated} · {task.updated_by === userId ? "Me" : "—"}
                      </strong>
                    </span>
                    <span>
                      <small>Created</small>
                      <strong>
                        {created} · {task.created_by === userId ? "Me" : "—"}
                      </strong>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="project-tasks-empty">
            <span className="empty-mark">
              <MdOutlineRadioButtonChecked />
            </span>
            <strong>No tasks in this project yet</strong>
            <span>Tasks connected to this project will appear here.</span>
          </div>
        )}
      </div>
      <div className="actions">
        <div className="project-actions">
          {popupProject.state === 1 ? (
            <button
              className="action poppins-regular"
              onClick={() => updateProjectState(2)}
            >
              Start
            </button>
          ) : (
            ""
          )}
          {popupProject.state !== 1 ? (
            <button
              className="action poppins-regular"
              onClick={() => updateProjectState(1)}
            >
              Reset
            </button>
          ) : (
            ""
          )}
          {popupProject.state !== 3 ? (
            <button
              className="action poppins-regular"
              onClick={() => updateProjectState(3)}
            >
              Complete
            </button>
          ) : (
            ""
          )}
        </div>
        <div>
          <button
            className="action poppins-regular delete"
            onClick={() => deleteProjectFn()}
          >
            Delete
          </button>
          <button
            className={
              "action poppins-regular save" +
              (Object.keys(projectUpdates).length !== 0 ? " enable-save" : "")
            }
            onClick={() => saveUpdates()}
          >
            Save
          </button>
        </div>
      </div>
      <button
        className="close-popup poppins-semibold"
        onClick={() => closeProjectPopup()}
        aria-label="Close project details"
      >
        ×
      </button>
    </div>
  );
}
