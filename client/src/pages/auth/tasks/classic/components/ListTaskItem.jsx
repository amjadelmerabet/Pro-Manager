// Icons
import { BiReset } from "react-icons/bi";
import { GrFormClock } from "react-icons/gr";
import { IoCheckmark, IoClose } from "react-icons/io5";
import { IconContext } from "react-icons/lib";
import { RiAlarmWarningFill } from "react-icons/ri";
import { FaFire, FaRegSnowflake } from "react-icons/fa";

// Styles
import "./ListTaskItem.css";
import { TbCheck, TbClock } from "react-icons/tb";

export default function ListTaskItem({
  task,
  userId,
  hoverOverTask,
  hoverOverTaskEnd,
  updatedStatus,
  openTaskClass,
  openTask,
  startTask,
  completeTask,
  resetTask,
  deleteTask,
  theme,
}) {
  return (
    <li
      className="task"
      onMouseEnter={() => hoverOverTask(task.task_id)}
      onMouseLeave={() => hoverOverTaskEnd()}
    >
      <div className="left">
        <div
          className={
            "priority" +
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
      <div className="right">
        <div className="properties">
          <div className="assignee">
            <div className="property-name poppins-semibold">Assigned to</div>
            <div className="property-value poppins-regular">
              {task.assigned_to === userId ? "You" : task.assigned_to}
            </div>
          </div>
          <div className="status">
            <div className="property-name poppins-semibold">State</div>
            <div
              className={
                "property-value poppins-regular" +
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
          <div className="priority-property">
            <div className="property-name poppins-semibold">Priority</div>
            <div
              className={
                "property-value priority-value poppins-regular" +
                (task.priority === 1
                  ? " high-priority"
                  : task.priority === 2
                    ? " medium-priority"
                    : " low-priority")
              }
            >
              {task.priority === 1
                ? "High"
                : task.priority === 2
                  ? "Medium"
                  : "Low"}
            </div>
          </div>
          <div className="updated">
            <div className="property-name poppins-semibold">Updated</div>
            <div className="property-value poppins-regular">{updatedStatus}</div>
          </div>
        </div>
      </div>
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
    </li>
  );
}
