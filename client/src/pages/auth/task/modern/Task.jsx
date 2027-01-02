import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { BiReset } from "react-icons/bi";
import { GrFormClock } from "react-icons/gr";
import { IoArrowBack, IoCheckmark, IoTrashOutline } from "react-icons/io5";
import { MdOutlineEdit, MdOutlineFolder } from "react-icons/md";
import { RiAlarmWarningFill } from "react-icons/ri";
import { FaFire, FaRegSnowflake } from "react-icons/fa";
import {
  FiActivity,
  FiClock,
  FiFlag,
  FiFolder,
  FiLayers,
  FiMessageSquare,
  FiSend,
  FiUser,
} from "react-icons/fi";
import SideMenu from "../../dashboard/modern/components/SideMenu";
import fetchUserTaskUtil from "./utils/fetchUserTaskUtil";
import fetchLinkedProjectUtil from "./utils/fetchLinkedProjectUtil";
import updateTaskUtil from "./utils/updateTaskUtil";
import getAccessTokenUtil from "./utils/getAccessTokenUtil";
import deleteTaskUtil from "./utils/deleteTaskUtil";
import fetchUserActivitiesUtil from "../../utils/fetchUserActivitiesUtil";
import "./Task.css";
import fetchTaskProjectsHistoryUtil from "../classic/utils/fetchTaskProjectsHistoryUtil";
import postNewCommentUtil from "../utils/postNewCommentUtil";
import fetchUserCommentsUtil from "../../utils/fetchUserCommentsUtil";
import fetchTaskWorkspaceUtil from "./utils/fetchTaskWorkspaceUtil";
import useModernTheme from "../../utils/useModernTheme";

const states = {
  1: ["To do", "to-do"],
  2: ["Doing", "doing"],
  3: ["Done", "done"],
};
const priorities = {
  1: ["High", RiAlarmWarningFill, "high"],
  2: ["Medium", FaFire, "medium"],
  3: ["Low", FaRegSnowflake, "low"],
};

const fieldDisplayValues = {
  name: {
    display: "Name",
  },
  state: {
    display: "State",
  },
  priority: {
    display: "Priority",
  },
  short_description: {
    display: "Short description",
  },
  description: {
    display: "Description",
  },
  assigned_to: {
    display: "Assigned to",
  },
  project: {
    display: "Project",
  },
  workspace: {
    display: "Workspace",
  },
};

const TaskStates = {
  1: {
    value: "To do",
  },
  2: {
    value: "Doing",
  },
  3: {
    value: "Done",
  },
};

const TaskPriorities = {
  1: {
    value: "High",
  },
  2: {
    value: "Medium",
  },
  3: {
    value: "Low",
  },
};

export default function TaskPageModern({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const isDark = useModernTheme(userId);
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState({});
  const [project, setProject] = useState({});
  const [tries, setTries] = useState(0);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    type: "",
  });
  const [loadTask, setLoadTask] = useState(0);
  const [loadProject, setLoadProject] = useState(false);
  const [taskFetched, setTaskFetched] = useState(false);
  const [taskUpdated, setTaskUpdated] = useState({ counter: 0, update: false });
  const [updatedSuccessfully, setUpdatedSuccessfully] = useState(false);
  const [taskDeleted, setTaskDeleted] = useState(false);
  const [editingField, setEditingField] = useState("");
  const [draftValue, setDraftValue] = useState("");
  const [userActivities, setUserActivities] = useState({
    loaded: false,
    activities: [],
  });
  const [fetchUserActivities, setFetchUserActivities] = useState(false);
  const [userActivitiesFetched, setUserActivitiesFetched] = useState(false);
  const [projectsHistory, setProjectsHistory] = useState({});
  const [fetchProjectsHistory, setFetchProjectsHistory] = useState(false);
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
  const [taskWorkspace, setTaskWorkspace] = useState({});
  const [fetchTaskWorkspace, setFetchTaskWorkspace] = useState(false);

  const authUser = JSON.parse(sessionStorage.getItem("authUser"));
  const token = authUser?.token;
  const sessionId = authUser?.sessionId;
  const workspace = authUser?.workspaceId;

  const location = useLocation();
  const prevPageIsProject = location.search.indexOf("project") !== -1;
  let projectId = "";
  if (prevPageIsProject) {
    const backUrl = location.search.replace("?backUrl=", "");
    projectId = backUrl.split("&")[1].replace("id=", "");
  }

  useEffect(() => {
    if (token)
      fetchUserTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        taskId,
        workspace,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setTask,
        setTokenValidated,
        setTaskFetched,
      );
  }, [loadTask]);

  useEffect(() => {
    if (task.project)
      fetchLinkedProjectUtil(
        task.project,
        workspace,
        sessionId,
        token,
        user,
        tokenValidated,
        setTokenValidated,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setProject,
      );
    if (taskFetched) {
      fetchTaskWorkspaceUtil(
        user,
        sessionId,
        token,
        task.workspace,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        setTaskWorkspace,
        setFetchTaskWorkspace,
      );
      fetchUserCommentsUtil(
        "task",
        taskId,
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
        "task",
        taskId,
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
  }, [taskFetched, loadProject, task.project]);

  useEffect(() => {
    if (fetchTaskWorkspace) {
      fetchTaskWorkspaceUtil(
        user,
        sessionId,
        token,
        task.workspace,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        setTaskWorkspace,
        setFetchTaskWorkspace,
      );
    }
  }, [fetchTaskWorkspace]);

  useEffect(() => {
    if (taskUpdated.update)
      updateTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        taskId,
        workspace,
        taskUpdated.updates,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setUpdatedSuccessfully,
        setTokenValidated,
      );
  }, [taskUpdated]);

  useEffect(() => {
    if (updatedSuccessfully) {
      setTaskUpdated((current) => ({ ...current, update: false }));
      setUpdatedSuccessfully(false);
      setLoadTask((current) => current + 1);
      fetchUserCommentsUtil(
        "task",
        taskId,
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
        "task",
        taskId,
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
        "task",
        taskId,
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
    let projects = [];
    userActivities.activities.forEach((activity) => {
      activity.audits.forEach((audit) => {
        if (
          audit.field === "project" &&
          projects.indexOf(audit.old_value) === -1 &&
          audit.old_value !== null
        ) {
          projects.push(audit.old_value);
        }
        if (
          audit.field === "project" &&
          projects.indexOf(audit.new_value) === -1 &&
          audit.new_value !== null
        ) {
          projects.push(audit.new_value);
        }
      });
    });
    if (
      (userActivitiesFetched && projects.length > 0) ||
      fetchProjectsHistory
    ) {
      fetchTaskProjectsHistoryUtil(
        projects,
        workspace,
        user,
        userId,
        sessionId,
        token,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        setProjectsHistory,
      );
    }
  }, [userActivitiesFetched, fetchProjectsHistory]);

  useEffect(() => {
    if (taskDeleted)
      deleteTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        taskId,
        workspace,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setTaskDeleted,
        setTokenValidated,
        navigate,
      );
  }, [taskDeleted]);

  useEffect(() => {
    if (newAccessToken.counter)
      getAccessTokenUtil(
        user,
        userId,
        sessionId,
        setTokenValidated,
        setTries,
        newAccessToken,
        loadTask,
        setLoadTask,
        taskUpdated,
        setTaskUpdated,
        setTaskDeleted,
        setLoadProject,
        () => {},
      );
  }, [newAccessToken]);

  const updateTask = (updates) =>
    setTaskUpdated((current) => ({
      counter: current.counter + 1,
      update: true,
      updates: { ...updates, updated_by: userId },
    }));

  const beginEdit = (field, value) => {
    setEditingField(field);
    setDraftValue(value ?? "");
  };

  const saveEdit = () => {
    updateTask({
      [editingField]:
        editingField === "priority" ? Number(draftValue) : draftValue,
    });
    setEditingField("");
  };

  const deleteTask = () => {
    if (window.confirm("Delete this task?")) {
      setTaskDeleted(true);
    }
  };

  const truncateProjectName = (name, maxLength = 30) =>
    name?.length > maxLength ? `${name.slice(0, maxLength)}...` : name;

  const postCommentFn = () => {
    if (!comment.comment.trim()) return;
    setComment((current) => {
      return {
        ...current,
        record: "task",
        recordId: taskId,
        type: "0",
        assigned_to: userId,
      };
    });
    setPostComment(true);
  };

  const formatAuditValue = (field, value, isOld = false) => {
    if (field === "workspace") return taskWorkspace.name || value;
    if (field === "assigned_to") return value === userId ? "Me" : "Other user";
    if (field === "state") return TaskStates[value]?.value || value;
    if (field === "priority") return TaskPriorities[value]?.value || value;
    if (field === "project") {
      if (value === null) return "Empty";
      if (!isOld && project.project_id === value) return project.name || value;
      return projectsHistory[value] || (value === project.project_id ? project.name : value);
    }
    return value === null || value === "" ? "Empty" : value;
  };

  if (!Object.keys(task).length)
    return (
      <div className={`task-page-modern${isDark ? " dark" : ""}`}>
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
          <main className="task-loading-main">
            <div className="task-loading poppins-regular">
              <span className="loading-spinner" aria-hidden="true" />
              <span>Loading task details…</span>
            </div>
          </main>
        </div>
      </div>
    );

  const [stateLabel, stateClass] = states[task.state] || states[1];
  const [priorityLabel, PriorityIcon, priorityClass] =
    priorities[task.priority] || priorities[3];

  return (
    <div className={`task-page-modern${isDark ? " dark" : ""}`}>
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
          <div className="task-shell">
            <div className="task-topbar">
              {!prevPageIsProject ? (
                <Link
                  to={`/auth/${user}/modern/workspace/${workspace}/tasks`}
                  className="back-link poppins-medium"
                >
                  <IoArrowBack aria-hidden="true" />
                  <span>All tasks</span>
                </Link>
              ) : (
                <Link
                  to={`/auth/${user}/modern/workspace/${workspace}/project/${projectId}`}
                  className="back-link poppins-medium"
                >
                  <IoArrowBack aria-hidden="true" />
                  <span>{project.name || "Back to project"}</span>
                </Link>
              )}
              <div className="task-actions">
                {task.state !== 1 && (
                  <button
                    className="action-btn poppins-medium"
                    onClick={() => updateTask({ state: 1 })}
                  >
                    <BiReset aria-hidden="true" />
                    To do
                  </button>
                )}
                {task.state === 1 && (
                  <button
                    className="action-btn poppins-medium"
                    onClick={() => updateTask({ state: 2 })}
                  >
                    <GrFormClock aria-hidden="true" />
                    Doing
                  </button>
                )}
                {task.state !== 3 && (
                  <button
                    className="action-btn complete poppins-medium"
                    onClick={() => updateTask({ state: 3 })}
                  >
                    <IoCheckmark aria-hidden="true" />
                    Done
                  </button>
                )}
                <button
                  className="action-btn delete poppins-medium"
                  onClick={deleteTask}
                >
                  <IoTrashOutline aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>

            <article className="task-details-card">
              <header className="task-card-header">
                <div className="task-heading">
                  <div className="heading-eyebrow-row">
                    <p className="task-eyebrow poppins-medium">Task details</p>
                    <span className={`task-state ${stateClass} poppins-medium`}>
                      {stateLabel}
                    </span>
                  </div>
                  <h1 className="poppins-semibold" title={task.name}>
                    {task.name}
                  </h1>
                </div>
                <p className="updated-at poppins-regular">
                  <FiClock aria-hidden="true" />
                  <span>
                    Updated{" "}
                    {new Date(task.updated_on).toLocaleDateString("fr")} at{" "}
                    {new Date(task.updated_on).toLocaleTimeString("fr")}
                  </span>
                </p>
              </header>

              <section className="task-meta poppins-regular">
                <div className="meta-item">
                  <span className="meta-label">
                    <FiUser aria-hidden="true" />
                    Assigned to
                  </span>
                  <strong className="meta-value">
                    {task.assigned_to === userId
                      ? "Me"
                      : task.assigned_to || "Unassigned"}
                  </strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">
                    <FiFolder aria-hidden="true" />
                    Project
                  </span>
                  {task.project ? (
                    <Link
                      to={`/auth/${user}/modern/workspace/${workspace}/project/${project.project_id}?backUrl=task&id=${taskId}`}
                      className="parent-project poppins-medium"
                      title={project.name}
                    >
                      <MdOutlineFolder aria-hidden="true" />
                      <span>
                        {truncateProjectName(project.name) || "Loading…"}
                      </span>
                    </Link>
                  ) : (
                    <span className="standalone-badge poppins-medium">
                      Standalone
                    </span>
                  )}
                </div>
                <div className="meta-item">
                  <span className="meta-label">
                    <FiLayers aria-hidden="true" />
                    Workspace
                  </span>
                  <strong className="meta-value">
                    {taskWorkspace.name || "—"}
                  </strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">
                    <FiFlag aria-hidden="true" />
                    Priority
                  </span>
                  {editingField === "priority" ? (
                    <select
                      className="inline-select poppins-regular"
                      value={draftValue}
                      onChange={(event) => setDraftValue(event.target.value)}
                    >
                      <option value="1">High</option>
                      <option value="2">Medium</option>
                      <option value="3">Low</option>
                    </select>
                  ) : (
                    <button
                      className={`priority-button ${priorityClass} poppins-medium`}
                      onClick={() => beginEdit("priority", task.priority)}
                    >
                      <PriorityIcon aria-hidden="true" />
                      {priorityLabel}
                      <MdOutlineEdit aria-hidden="true" />
                    </button>
                  )}
                </div>
              </section>

              {editingField === "priority" && (
                <div className="edit-actions priority-edit">
                  <button
                    className="cancel-btn poppins-medium"
                    onClick={() => setEditingField("")}
                  >
                    Cancel
                  </button>
                  <button className="save poppins-medium" onClick={saveEdit}>
                    Save
                  </button>
                </div>
              )}

              <div className="task-sections">
                <EditableSection
                  label="Short description"
                  field="short_description"
                  value={task.short_description}
                  placeholder="No short description provided."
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
                  value={task.description}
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
                  placeholder="Write a comment or progress note…"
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
                              {isActivity ? "Updated task" : "Commented"}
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
                                    {fieldDisplayValues[audit.field]?.display ||
                                      audit.field}
                                  </span>
                                  {audit.type === "update" &&
                                  audit.old_value !== "[No audit]" ? (
                                    <div className="changes">
                                      <span className="new-value">
                                        {formatAuditValue(
                                          audit.field,
                                          audit.new_value,
                                          false,
                                        )}
                                      </span>
                                      <span className="change-sep">was</span>
                                      <span className="old-value">
                                        {formatAuditValue(
                                          audit.field,
                                          audit.old_value,
                                          true,
                                        )}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="changes">
                                      <span className="new-value">
                                        {formatAuditValue(
                                          audit.field,
                                          audit.new_value,
                                          false,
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
                  <span>Updates and comments on this task will show up here.</span>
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
    <section className="task-content poppins-regular">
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
            <button className="cancel-btn poppins-medium" onClick={cancelEdit}>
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
