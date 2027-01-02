import { FaCheck, FaFolderPlus, FaPlus } from "react-icons/fa";

import "./QuickActions.css";

export default function QuickActions({
  openNewTaskPopup,
  openNewProjectPopup,
  theme,
}) {
  return (
    <div
      className={
        "quick-actions" +
        (theme === "light" || theme === "" ? " light" : " dark")
      }
    >
      <div className="quick-actions-heading">
        <h4 className="title poppins-bold">Quick actions</h4>
        <span className="subtitle poppins-regular">Jump straight into your work</span>
      </div>
      <ul className="actions poppins-regular">
        <li className="action">
          <button
            className="poppins-regular"
            onClick={() => openNewTaskPopup()}
          >
            <span className="action-icon" aria-hidden="true"><FaPlus /></span>
            Create a new task
            <span className="action-arrow" aria-hidden="true">↗</span>
          </button>
        </li>
        <li className="action">
          <button
            className="poppins-regular"
            onClick={() => openNewProjectPopup()}
          >
            <span className="action-icon" aria-hidden="true"><FaFolderPlus /></span>
            Create a new project
            <span className="action-arrow" aria-hidden="true">↗</span>
          </button>
        </li>
        <li className="action feature-disabled">
          <button className="poppins-regular" disabled>
            <span className="action-icon" aria-hidden="true"><FaCheck /></span>
            Complete today&apos;s tasks
            <span className="action-badge">Soon</span>
          </button>
        </li>
      </ul>
    </div>
  );
}
