import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { BiReset } from "react-icons/bi";
import { GrFormClock } from "react-icons/gr";
import { IoArrowBack, IoCheckmark, IoTrashOutline } from "react-icons/io5";
import { MdOutlineEdit, MdOutlineRadioButtonChecked } from "react-icons/md";
import {
  FiActivity,
  FiCalendar,
  FiCheckSquare,
  FiClock,
  FiLayers,
  FiMessageSquare,
  FiSend,
  FiUser,
} from "react-icons/fi";
import { RiAlarmWarningFill } from "react-icons/ri";
import { FaFire, FaRegSnowflake } from "react-icons/fa";
import SideMenu from "../../dashboard/modern/components/SideMenu";
import fetchUserProjectUtil from "./utils/fetchUserProjectUtil";
import updateProjectUtil from "./utils/updateProjectUtil";
import deleteProjectUtil from "./utils/deleteProjectUtil";
import getAccessTokenUtil from "./utils/getAccessTokenUtil";
import "./Project.css";
import fetchProjectTasksUtil from "../utils/fetchProjectTasksUtil";
import fetchUserActivitiesUtil from "../../utils/fetchUserActivitiesUtil";
import postNewCommentUtil from "../utils/postNewCommentUtil";
import fetchUserCommentsUtil from "../../utils/fetchUserCommentsUtil";
import fetchProjectWorkspaceUtil from "./utils/fetchProjectWorkspaceUtil";
import useModernTheme from "../../utils/useModernTheme";

const states = {
  1: ["Not started", "not-started"],
  2: ["In progress", "in-progress"],
  3: ["Completed", "completed"],
};

const taskStates = {
  1: { label: "To do", class: "to-do" },
  2: { label: "Doing", class: "doing" },
  3: { label: "Done", class: "done" },
};

const taskPriorities = {
  1: { label: "High", class: "high", Icon: RiAlarmWarningFill },
  2: { label: "Medium", class: "medium", Icon: FaFire },
  3: { label: "Low", class: "low", Icon: FaRegSnowflake },
};

const fieldDiplayValues = {
  name: {
    display: "Name",
  },
  state: {
    display: "State",
  },
  description: {
    display: "Description",
  },
  owner: {
    display: "Owner",
  },
  deadline: {
    display: "Deadline",
  },
  workspace: {
    display: "Workspace",
  },
};

const ProjectStates = {
  1: {
    value: "Not started",
  },
  2: {
    value: "In progress",
  },
  3: {
    value: "Completed",
  },
};

export default function ProjectPageModern({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const isDark = useModernTheme(userId);
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState({});
  const [tries, setTries] = useState(0);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    type: "",
  });
  const [loadProject, setLoadProject] = useState(0);
  const [projectLoaded, setProjectLoaded] = useState(false);
  const [projectUpdated, setProjectUpdated] = useState({
    counter: 0,
    update: false,
    updates: {},
  });
  const [updatedSuccessfully, setUpdatedSuccessfully] = useState(false);
  const [projectDeleted, setProjectDeleted] = useState(false);
  const [editingField, setEditingField] = useState("");
  const [draftValue, setDraftValue] = useState("");
  const [projectTasks, setProjectTasks] = useState([]);
  const [fetchProjectTasks, setFetchProjectTasks] = useState(0);
  const [userActivities, setUserActivities] = useState({
    loaded: false,
    activities: [],
  });
  const [fetchUserActivities, setFetchUserActivities] = useState(false);
  const [userActivitiesFetched, setUserActivitiesFetched] = useState(false);
  const [comment, setComment] = useState({ comment: "" });
  const [postComment, setPostComment] = useState(false);
  const [newCommentPosted, setNewCommentPosted] = useState(false);
  const [userComments, setUserComments] = useState({
    loaded: false,
    comments: [],
  });
  const [fetchUserComments, setFetchUserComments] = useState(false);
  const [userCommentsFetched, setUserCommentsFetched] = useState(false);
  const [activitiesAndComments, setActivitiesAndComments] = useState([]);
  const [projectWorkspace, setProjectWorkspace] = useState({});
  const [fetchProjectWorkspace, setFetchProjectWorkspace] = useState(false);

  const authUser = JSON.parse(sessionStorage.getItem("authUser"));
  const token = authUser?.token;
  const sessionId = authUser?.sessionId;
  const workspace = authUser?.workspaceId;

  const location = useLocation();
  const prevPageIsTask = location.search.indexOf("task") !== -1;
  let taskId = "";
  if (prevPageIsTask) {
    const backUrl = location.search.replace("?backUrl=", "");
    taskId = backUrl.split("&")[1].replace("id=", "");
  }

  useEffect(() => {
    fetchProjectTasksUtil(
      projectId,
      workspace,
      sessionId,
      token,
      setProjectTasks,
      tokenValidated,
      setTokenValidated,
      user,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
    );
  }, []);

  useEffect(() => {
    if (token)
      fetchUserProjectUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        projectId,
        workspace,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setProject,
        setTokenValidated,
        setProjectLoaded,
      );
  }, [loadProject]);

  useEffect(() => {
    if (projectLoaded) {
      fetchProjectWorkspaceUtil(
        user,
        sessionId,
        token,
        project.workspace,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        setProjectWorkspace,
        setFetchProjectWorkspace,
      );
      fetchUserCommentsUtil(
        "project",
        projectId,
        workspace,
        user,
        sessionId,
        token,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setUserComments,
        setUserCommentsFetched,
      );
      fetchUserActivitiesUtil(
        "project",
        projectId,
        workspace,
        user,
        sessionId,
        token,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setUserActivities,
        setFetchUserActivities,
        setUserActivitiesFetched,
      );
    }
  }, [projectLoaded]);

  useEffect(() => {
    if (projectUpdated.update)
      updateProjectUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        projectId,
        projectUpdated.updates,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setUpdatedSuccessfully,
        setTokenValidated,
      );
  }, [projectUpdated]);

  useEffect(() => {
    if (updatedSuccessfully) {
      setProjectUpdated((current) => ({ ...current, update: false }));
      setUpdatedSuccessfully(false);
      setLoadProject((current) => current + 1);
      fetchUserCommentsUtil(
        "project",
        projectId,
        workspace,
        user,
        sessionId,
        token,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setUserComments,
        setUserCommentsFetched,
      );
      fetchUserActivitiesUtil(
        "project",
        projectId,
        workspace,
        user,
        sessionId,
        token,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setUserActivities,
        setFetchUserActivities,
        setUserActivitiesFetched,
      );
    }
  }, [updatedSuccessfully]);

  useEffect(() => {
    if (projectDeleted)
      deleteProjectUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        projectId,
        workspace,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setProjectDeleted,
        setTokenValidated,
        navigate,
      );
  }, [projectDeleted]);

  useEffect(() => {
    if (fetchProjectTasks > 0) {
      fetchProjectTasksUtil(
        projectId,
        workspace,
        sessionId,
        token,
        setProjectTasks,
        tokenValidated,
        setTokenValidated,
        user,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
      );
    }
  }, [fetchProjectTasks]);

  useEffect(() => {
    if (postComment) {
      postNewCommentUtil(
        comment,
        user,
        sessionId,
        token,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setPostComment,
        setNewCommentPosted,
      );
    }
  }, [postComment]);

  useEffect(() => {
    if (newCommentPosted) {
      setComment({ comment: "" });
      setTimeout(() => {
        setNewCommentPosted(false);
      }, 250);
      setFetchUserComments(true);
      setTimeout(() => {
        setFetchUserComments(false);
      }, 250);
    }
  }, [newCommentPosted]);

  useEffect(() => {
    if (fetchUserComments) {
      fetchUserCommentsUtil(
        "project",
        projectId,
        workspace,
        user,
        sessionId,
        token,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setUserComments,
        setUserCommentsFetched,
      );
    }
  }, [fetchUserComments]);

  useEffect(() => {
    if (userActivitiesFetched || userCommentsFetched) {
      let tempArr = [...userActivities.activities, ...userComments.comments];
      tempArr.sort(
        (a, b) =>
          new Date(b.created_on).getTime() - new Date(a.created_on).getTime(),
      );
      setActivitiesAndComments(tempArr);
    }
  }, [userActivitiesFetched, userCommentsFetched]);

  useEffect(() => {
    if (newAccessToken.counter)
      getAccessTokenUtil(
        user,
        userId,
        sessionId,
        setTokenValidated,
        setTries,
        newAccessToken,
        setLoadProject,
        setProjectUpdated,
        setProjectDeleted,
        setFetchUserActivities,
        setFetchProjectWorkspace,
      );
  }, [newAccessToken]);

  const updateProject = (updates) =>
    setProjectUpdated((current) => ({
      counter: current.counter + 1,
      update: true,
      updates: { ...updates, updated_by: userId },
    }));

  const beginEdit = (field, value) => {
    setEditingField(field);
    setDraftValue(value ?? "");
  };

  const saveEdit = () => {
    updateProject({
      [editingField]:
        editingField === "state" ? Number(draftValue) : draftValue,
    });
    setEditingField("");
  };

  const deadline = project.deadline ? new Date(project.deadline) : null;
  const isOverdue =
    Boolean(deadline) && new Date() > deadline && project.state !== 3;
  const [stateLabel, stateClass] = states[project.state] || states[1];
  const projectNameWords =
    Object.keys(project).length > 0 ? project.name.split(" ").length : 0;

  const completedTasksCount = projectTasks.filter(
    (task) => task.state === 3,
  ).length;
  const completionPercent =
    projectTasks.length > 0
      ? Math.round((completedTasksCount / projectTasks.length) * 100)
      : 0;

  const openTask = (selectedTaskId) => {
    navigate(
      `/auth/${user}/modern/workspace/${workspace}/task/${selectedTaskId}?backUrl=project&id=${project.project_id}`,
    );
  };

  const postCommentFn = () => {
    if (!comment.comment.trim()) return;
    setComment((current) => {
      return {
        ...current,
        record: "project",
        recordId: projectId,
        type: "0",
        owner: userId,
      };
    });
    setPostComment(true);
  };

  const formatAuditValue = (field, value) => {
    if (field === "workspace") return projectWorkspace.name || value;
    if (field === "owner") return value === userId ? "Me" : value || "Unknown";
    if (field === "state") return ProjectStates[value]?.value || value;
    return value === null || value === "" ? "Empty" : value;
  };

  const backTaskName =
    projectTasks.find((task) => task.task_id === taskId)?.name ||
    (projectTasks.length > 0 ? "Back to task" : "Loading...");

  if (!Object.keys(project).length)
    return (
      <div className={`project-page-modern${isDark ? " dark" : ""}`}>
        <div className="page-container">
          <SideMenu
            user={user}
            darkMode={isDark}
            setPreviewModernUI={setPreviewModernUI}
            useLocalRecentWork={true}
            setAuthentication={setAuthentication}
            setCheckingNewUserDone={setCheckingNewUserDone}
            workspace={workspace}
          />
          <main className="project-loading-main">
            <div className="project-loading poppins-regular">
              <span className="loading-spinner" aria-hidden="true" />
              <span>Loading project details…</span>
            </div>
          </main>
        </div>
      </div>
    );

  return (
    <div className={`project-page-modern${isDark ? " dark" : ""}`}>
      <div className="page-container">
        <SideMenu
          user={user}
          darkMode={isDark}
          setPreviewModernUI={setPreviewModernUI}
          useLocalRecentWork={true}
          setAuthentication={setAuthentication}
          setCheckingNewUserDone={setCheckingNewUserDone}
          workspace={workspace}
        />
        <main>
          <div className="project-shell">
            <div className="project-topbar">
              {!prevPageIsTask ? (
                <Link
                  to={`/auth/${user}/modern/workspace/${workspace}/projects`}
                  className="back-link poppins-medium"
                >
                  <IoArrowBack aria-hidden="true" />
                  <span>All projects</span>
                </Link>
              ) : (
                <Link
                  to={`/auth/${user}/modern/workspace/${workspace}/task/${taskId}`}
                  className="back-link poppins-medium"
                >
                  <IoArrowBack aria-hidden="true" />
                  <span>{backTaskName}</span>
                </Link>
              )}
              <div className="project-actions">
                {project.state !== 1 && (
                  <button
                    className="action-btn poppins-medium"
                    onClick={() => updateProject({ state: 1 })}
                  >
                    <BiReset aria-hidden="true" />
                    Reset
                  </button>
                )}
                {project.state === 1 && (
                  <button
                    className="action-btn poppins-medium"
                    onClick={() => updateProject({ state: 2 })}
                  >
                    <GrFormClock aria-hidden="true" />
                    Start
                  </button>
                )}
                {project.state !== 3 && (
                  <button
                    className="action-btn complete poppins-medium"
                    onClick={() => updateProject({ state: 3 })}
                  >
                    <IoCheckmark aria-hidden="true" />
                    Complete
                  </button>
                )}
                <button
                  className="action-btn delete poppins-medium"
                  onClick={() =>
                    window.confirm("Delete this project?") &&
                    setProjectDeleted(true)
                  }
                >
                  <IoTrashOutline aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>

            <article className="project-details-card">
              <header className="project-card-header">
                <div className="project-heading">
                  <div className="heading-eyebrow-row">
                    <p className="project-eyebrow poppins-medium">
                      Project details
                    </p>
                    <span
                      className={`project-state ${stateClass} poppins-medium`}
                    >
                      {stateLabel}
                    </span>
                  </div>
                  <h1
                    className={
                      "poppins-semibold" +
                      (projectNameWords > 5 ? " long-name" : "")
                    }
                    title={project.name}
                  >
                    {project.name}
                  </h1>
                </div>
                <p className="updated-at poppins-regular">
                  <FiClock aria-hidden="true" />
                  <span>
                    Updated{" "}
                    {new Date(project.updated_on).toLocaleDateString("fr")} at{" "}
                    {new Date(project.updated_on).toLocaleTimeString("fr")}
                  </span>
                </p>
              </header>

              <section className="project-meta poppins-regular">
                <div className="meta-item">
                  <span className="meta-label">
                    <FiUser aria-hidden="true" />
                    Owned by
                  </span>
                  <strong className="meta-value">
                    {project.owner === userId
                      ? "Me"
                      : project.owner || "Unknown"}
                  </strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">
                    <FiCalendar aria-hidden="true" />
                    Deadline
                  </span>
                  <strong
                    className={`meta-value${isOverdue ? " overdue" : ""}`}
                  >
                    {deadline ? deadline.toLocaleDateString("fr") : "No deadline"}
                    {isOverdue ? " · Overdue" : ""}
                  </strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">
                    <FiLayers aria-hidden="true" />
                    Workspace
                  </span>
                  <strong className="meta-value">
                    {projectWorkspace.name || "—"}
                  </strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">
                    <MdOutlineRadioButtonChecked aria-hidden="true" />
                    Status
                  </span>
                  {editingField === "state" ? (
                    <select
                      className="inline-select poppins-regular"
                      value={draftValue}
                      onChange={(event) => setDraftValue(event.target.value)}
                    >
                      <option value="1">Not started</option>
                      <option value="2">In progress</option>
                      <option value="3">Completed</option>
                    </select>
                  ) : (
                    <button
                      className={`state-button ${stateClass} poppins-medium`}
                      onClick={() => beginEdit("state", project.state)}
                    >
                      {stateLabel}
                      <MdOutlineEdit aria-hidden="true" />
                    </button>
                  )}
                </div>
              </section>

              {editingField === "state" && (
                <div className="edit-actions state-edit">
                  <button
                    className="cancel-btn poppins-medium"
                    onClick={() => setEditingField("")}
                  >
                    Cancel
                  </button>
                  <button
                    className="save poppins-medium"
                    onClick={saveEdit}
                  >
                    Save
                  </button>
                </div>
              )}

              <div className="project-sections">
                <EditableSection
                  label="Project name"
                  field="name"
                  value={project.name}
                  placeholder="No project name provided."
                  editingField={editingField}
                  draftValue={draftValue}
                  setDraftValue={setDraftValue}
                  beginEdit={beginEdit}
                  saveEdit={saveEdit}
                  cancelEdit={() => setEditingField("")}
                />
                <EditableSection
                  label="Description"
                  field="description"
                  value={project.description}
                  placeholder="No description provided."
                  multiline
                  editingField={editingField}
                  draftValue={draftValue}
                  setDraftValue={setDraftValue}
                  beginEdit={beginEdit}
                  saveEdit={saveEdit}
                  cancelEdit={() => setEditingField("")}
                />
              </div>
            </article>

            <section className="detail-panel project-tasks-panel">
              <div className="panel-header">
                <div className="panel-title-group">
                  <span className="panel-icon" aria-hidden="true">
                    <FiCheckSquare />
                  </span>
                  <h2 className="panel-title poppins-semibold">
                    Project tasks
                  </h2>
                  <span className="panel-count poppins-medium">
                    {projectTasks.length}
                  </span>
                </div>
                {projectTasks.length > 0 && (
                  <div className="tasks-progress">
                    <span className="tasks-progress-label poppins-regular">
                      {completedTasksCount} of {projectTasks.length} done (
                      {completionPercent}%)
                    </span>
                    <div className="progress-track" aria-hidden="true">
                      <div
                        className="progress-fill"
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {projectTasks.length > 0 ? (
                <div className="project-tasks-scroll">
                  <table className="tasks poppins-regular">
                    <thead>
                      <tr>
                        <th className="poppins-semibold">Name</th>
                        <th className="poppins-semibold">State</th>
                        <th className="poppins-semibold">Priority</th>
                        <th className="poppins-semibold">Assigned to</th>
                        <th className="poppins-semibold">Updated</th>
                        <th className="poppins-semibold">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projectTasks.map((task) => {
                        const stateInfo = taskStates[task.state] || taskStates[1];
                        const priorityInfo =
                          taskPriorities[task.priority] || taskPriorities[3];
                        const PriorityIcon = priorityInfo.Icon;
                        return (
                          <tr
                            className="project-task"
                            onClick={() => openTask(task.task_id)}
                            key={task.task_id}
                          >
                            <td className="task-name-cell">
                              <div>
                                <span
                                  className={`task-row-icon ${stateInfo.class}`}
                                  aria-hidden="true"
                                >
                                  <MdOutlineRadioButtonChecked />
                                </span>
                                <span className="task-row-label">
                                  {task.name}
                                </span>
                              </div>
                            </td>
                            <td>
                              <span
                                className={`task-state-pill ${stateInfo.class} poppins-medium`}
                              >
                                {stateInfo.label}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`task-priority-pill ${priorityInfo.class} poppins-medium`}
                              >
                                <PriorityIcon aria-hidden="true" />
                                {priorityInfo.label}
                              </span>
                            </td>
                            <td>
                              {task.assigned_to === userId ? "Me" : "—"}
                            </td>
                            <td className="date-cell">
                              {new Date(task.updated_on).toLocaleString("fr")}
                            </td>
                            <td className="date-cell">
                              {new Date(task.created_on).toLocaleString("fr")}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="panel-empty poppins-regular">
                  <span className="panel-empty-icon" aria-hidden="true">
                    <MdOutlineRadioButtonChecked />
                  </span>
                  <strong className="poppins-medium">
                    No tasks in this project yet
                  </strong>
                  <span>Tasks linked to this project will appear here.</span>
                </div>
              )}
            </section>

            <section className="detail-panel activity-panel">
              <div className="panel-header">
                <div className="panel-title-group">
                  <span className="panel-icon" aria-hidden="true">
                    <FiActivity />
                  </span>
                  <h2 className="panel-title poppins-semibold">
                    Comments &amp; Activity Log
                  </h2>
                  <span className="panel-count poppins-medium">
                    {activitiesAndComments.length}
                  </span>
                </div>
              </div>

              <div className="comment-composer">
                <textarea
                  name="comment-input"
                  className="comment-input poppins-regular"
                  rows="3"
                  placeholder="Write a comment or status update…"
                  value={comment.comment}
                  onChange={(e) =>
                    setComment({ ...comment, comment: e.target.value })
                  }
                />
                <div className="composer-actions">
                  <button
                    className="post-comment poppins-medium"
                    onClick={postCommentFn}
                    disabled={!comment.comment.trim()}
                  >
                    <FiSend aria-hidden="true" />
                    Post comment
                  </button>
                </div>
              </div>

              {activitiesAndComments.length !== 0 ? (
                <div className="user-activities poppins-regular">
                  {activitiesAndComments.map((activity, index) => {
                    const isActivity = Boolean(activity.activity_id);
                    const authorLabel =
                      activity.created_by === userId ? "Me" : "Other user";
                    return (
                      <div
                        key={
                          activity.activity_id ||
                          activity.comment_id ||
                          `item-${index}`
                        }
                        className={`timeline-item ${isActivity ? "activity" : "comment"}`}
                      >
                        <div className="timeline-marker" aria-hidden="true">
                          {isActivity ? <FiActivity /> : <FiMessageSquare />}
                        </div>
                        <div className="timeline-body">
                          <div className="activity-header">
                            <span className="activity-user poppins-medium">
                              {authorLabel}
                            </span>
                            <span className="dot" aria-hidden="true" />
                            <span className="activity-type">
                              {isActivity ? "Updated project" : "Commented"}
                            </span>
                            <span className="activity-time">
                              {new Date(activity.created_on).toLocaleString()}
                            </span>
                          </div>
                          {isActivity ? (
                            <div className="updates">
                              {activity.audits.map((audit, auditIndex) => (
                                <div key={auditIndex} className="update">
                                  <span className="field poppins-medium">
                                    {fieldDiplayValues[audit.field]?.display ||
                                      audit.field}
                                  </span>
                                  {audit.type === "update" &&
                                  audit.old_value !== "[No audit]" ? (
                                    <div className="changes">
                                      <span className="new-value">
                                        {formatAuditValue(
                                          audit.field,
                                          audit.new_value,
                                        )}
                                      </span>
                                      <span className="change-sep">was</span>
                                      <span className="old-value">
                                        {formatAuditValue(
                                          audit.field,
                                          audit.old_value,
                                        )}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="changes">
                                      <span className="new-value">
                                        {formatAuditValue(
                                          audit.field,
                                          audit.new_value,
                                        )}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="comment-content">{activity.value}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : !userActivities.loaded || !userComments.loaded ? (
                <div className="activity-state poppins-regular">
                  Loading activity log…
                </div>
              ) : (
                <div className="panel-empty compact poppins-regular">
                  <span className="panel-empty-icon" aria-hidden="true">
                    <FiActivity />
                  </span>
                  <strong className="poppins-medium">No activity yet</strong>
                  <span>Updates and comments on this project will show up here.</span>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

function EditableSection({
  label,
  field,
  value,
  placeholder,
  multiline,
  editingField,
  draftValue,
  setDraftValue,
  beginEdit,
  saveEdit,
  cancelEdit,
}) {
  const editing = editingField === field;
  return (
    <section className="project-content poppins-regular">
      <div className="section-heading">
        <h2 className="poppins-semibold">{label}</h2>
        {!editing && (
          <button
            className="edit-trigger poppins-medium"
            onClick={() => beginEdit(field, value)}
          >
            <MdOutlineEdit aria-hidden="true" />
            Edit
          </button>
        )}
      </div>
      {editing ? (
        <div className="edit-form">
          <textarea
            className="edit-textarea poppins-regular"
            rows={multiline ? 5 : 2}
            value={draftValue}
            onChange={(event) => setDraftValue(event.target.value)}
          />
          <div className="edit-actions">
            <button
              className="cancel-btn poppins-medium"
              onClick={cancelEdit}
            >
              Cancel
            </button>
            <button className="save poppins-medium" onClick={saveEdit}>
              Save
            </button>
          </div>
        </div>
      ) : (
        <p className={`content-text${!value ? " empty" : ""}`}>
          {value || placeholder}
        </p>
      )}
    </section>
  );
}
