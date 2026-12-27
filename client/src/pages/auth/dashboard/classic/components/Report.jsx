import { Link } from "react-router";
import {
  TbClock,
  TbFolder,
  TbFolderCheck,
  TbFolderCog,
  TbSquare,
  TbSquareCheck,
} from "react-icons/tb";

import "./Report.css";

export default function Report({
  name,
  type,
  user,
  value,
  state,
  theme,
  workspace,
}) {
  const taskStatusIcons = [TbSquare, TbClock, TbSquareCheck];
  const projectStatusIcon = [TbFolder, TbFolderCog, TbFolderCheck];
  const TaskStatusIcon = taskStatusIcons[state - 1] || TbSquareCheck;
  const ProjectStatusIcon = projectStatusIcon[state - 1] || TbFolder;
  const ItemIcon = type === "project" ? ProjectStatusIcon : TaskStatusIcon;
  const target = `/auth/${user}/classic/workspace/${workspace}/${
    type === "project" ? "projects" : "tasks"
  }?filter=state=${state}`;

  if (type === "project") {
    return (
      <div
        className={
          "report" + (theme === "light" || theme === "" ? " light" : " dark")
        }
      >
        <div className="report-heading">
          <span className="report-icon" aria-hidden="true">
            <ItemIcon />
          </span>
          <span className="report-title poppins-bold">{name}</span>
        </div>
        <div className="report-value poppins-bold">{value}</div>
        <Link className="report-link poppins-regular" to={target}>
          View {type === "project" ? "projects" : "tasks"}
          <span aria-hidden="true"> ↗</span>
        </Link>
      </div>
    );
  } else if (type === "task") {
    return (
      <div
        className={
          "report" + (theme === "light" || theme === "" ? " light" : " dark")
        }
      >
        <div className="report-heading">
          <span className="report-icon" aria-hidden="true">
            <ItemIcon />
          </span>
          <span className="report-title poppins-bold">{name}</span>
        </div>
        <div className="report-value poppins-bold">{value}</div>
        <Link className="report-link poppins-regular" to={target}>
          View tasks<span aria-hidden="true"> ↗</span>
        </Link>
      </div>
    );
  }
}
