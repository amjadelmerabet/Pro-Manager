// Icons
import { IconContext } from "react-icons/lib";
import { GrFormClock } from "react-icons/gr";
import { BiReset } from "react-icons/bi";
import { IoCheckmark, IoClose } from "react-icons/io5";
import { FaFire, FaRegSnowflake } from "react-icons/fa";
import { RiAlarmWarningFill } from "react-icons/ri";

// Styles
import "./GridTaskItem.css";
import { TbCheck, TbClock, TbFolderFilled } from "react-icons/tb";

export default function GridTaskItem({
  task,
  projects = [],
  projectsFetched = false,
  openTaskClass,
  openTask,
  hoverOverTask,
  hoverOverTaskEnd,
  updatedStatus,
  startTask,
  completeTask,
  resetTask,
  deleteTask,
  userId,
  theme,
}) {
  const linkedProject = projects.find(
    (project) => String(project.project_id) === String(task.project),
  );
  const projectLabel = task.project
    ? linkedProject?.name || (projectsFetched ? "No project" : "Loading ...")
    : "No project";

  return (
    <div
      className="task"
      onMouseEnter={() => hoverOverTask(task.task_id)}
      onMouseLeave={() => hoverOverTaskEnd()}
    >
      <div className="open-task">
        <button
          className={
            "open poppins-semibold" +
            (openTaskClass === task.task_id ? " visible" : "")
          }
          onClick={() => openTask(task.task_id)}
        >
          Open
        </button>
      </div>
      <div className="task-actions">
        {task.state === 1 ? (
          <button
            className="start-task poppins-semibold"
            onClick={() => startTask(task.task_id)}
          >
            <IconContext.Provider
              value={{
                style: {
                  color:
                    theme === "light" || theme === ""
                      ? "rgb(245, 200, 45)"
                      : "rgb(255, 215, 65)",
                  fontSize: "20px",
                },
              }}
            >
              <TbClock />
            </IconContext.Provider>
          </button>
        ) : (
          ""
        )}
        {task.state !== 1 ? (
          <button
            className="reset-task poppins-semibold"
            onClick={() => resetTask(task.task_id)}
          >
            <IconContext.Provider
              value={{
                style: {
                  color:
                    theme === "light" || theme === ""
                      ? "rgb(45, 180, 245)"
                      : "rgb(45, 200, 255)",
                  fontSize: "20px",
                },
              }}
            >
              <BiReset />
            </IconContext.Provider>
          </button>
        ) : (
          ""
        )}
        {task.state !== 3 ? (
          <button
            className="complete-task poppins-semibold"
            onClick={() => completeTask(task.task_id)}
          >
            <IconContext.Provider
              value={{
                style: {
                  color:
                    theme === "light" || theme === ""
                      ? "rgb(0, 200, 45)"
                      : "rgb(25, 255, 65)",
                  fontSize: "22px",
                },
              }}
            >
              <TbCheck />
            </IconContext.Provider>
          </button>
        ) : (
          ""
        )}
        <button
          type="button"
          className="delete-task poppins-semibold"
          onClick={() => deleteTask(task.task_id)}
        >
          <IconContext.Provider
            value={{
              style: {
                color:
                  theme === "light" || theme === ""
                    ? "rgb(225, 0, 45)"
                    : "rgb(255, 20, 65)",
                fontSize: "24px",
              },
            }}
          >
            <IoClose />
          </IconContext.Provider>
        </button>
      </div>
      <div className="task-header">
        <div
          className={
            "priority task-icon" +
            (task.priority === 1
              ? " high-priority"
              : task.priority === 2
                ? " medium-priority"
                : " low-priority")
          }
        >
          <IconContext.Provider
            value={{
              style: {
                color:
                  task.priority === 1
                    ? theme === "light" || theme === ""
                      ? "rgb(245, 0, 45)"
                      : "rgb(255, 20, 65)"
                    : task.priority === 2
                      ? theme === "light" || theme === ""
                        ? "rgb(245, 120, 0)"
                        : "rgb(255, 145, 20)"
                      : theme === "light" || theme === ""
                        ? "rgb(0, 120, 245)"
                        : "rgb(0, 145, 255)",
              },
            }}
          >
            {task.priority === 1 ? (
              <RiAlarmWarningFill />
            ) : task.priority === 2 ? (
              <FaFire />
            ) : (
              <FaRegSnowflake />
            )}
          </IconContext.Provider>
        </div>
        <div className="task-name poppins-regular">{task.name}</div>
      </div>
      <div className="task-body poppins-regular">
        <div className="assigned-to">
          <div className="property-name poppins-semibold">Assigned to</div>
          <div className="property-value">
            {task.assigned_to === userId ? "You" : task.assigned_to}
          </div>
        </div>
        <div className="status poppins-regular">
          <div className="property-name poppins-semibold">State</div>
          <div
            className={
              "property-value" +
              (task.state === 1
                ? " to-do-state"
                : task.state === 2
                  ? " doing-state"
                  : " done-state")
            }
          >
            <span
              className={
                "state" +
                (task.state === 1
                  ? " to-do"
                  : task.state === 2
                    ? " doing"
                    : " done")
              }
            ></span>
            {task.state === 1 ? "To do" : task.state === 2 ? "Doing" : "Done"}
          </div>
        </div>
        <div className="project-field">
          <div className="property-name poppins-semibold">Project</div>
          <div className="property-value project-value">
            <TbFolderFilled aria-hidden="true" />
            <span>{projectLabel}</span>
          </div>
        </div>
      </div>
      <div className="updated poppins-regular">Updated {updatedStatus}</div>
    </div>
  );
}
