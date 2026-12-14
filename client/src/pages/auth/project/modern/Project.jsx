import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { BiReset } from "react-icons/bi";
import { GrFormClock } from "react-icons/gr";
import { IoArrowBack, IoCheckmark, IoTrashOutline } from "react-icons/io5";
import { MdOutlineEdit, MdOutlineRadioButtonChecked } from "react-icons/md";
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
import { IconContext } from "react-icons/lib";
import { FaRegCommentAlt } from "react-icons/fa";
import fetchProjectWorkspaceUtil from "./utils/fetchProjectWorkspaceUtil";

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
  1: { label: "High", class: "high" },
  2: { label: "Medium", class: "medium" },
  3: { label: "Low", class: "low" },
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

const truncateProjectName = (name, maxLength = 30) =>
  name?.length > maxLength ? `${name.slice(0, maxLength)}...` : name;

export default function ProjectPageModern({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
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
  const [stateLabel, stateClass] = states[project.state] || states[1];

  const projectNameWords =
    Object.keys(project).length > 0 ? project.name.split(" ").length : 0;

  const openTask = (taskId) => {
    navigate(
      `/auth/${user}/modern/workspace/${workspace}/task/${taskId}?backUrl=project&id=${project.project_id}`,
    );
  };

  const postCommentFn = () => {
    setComment((comment) => {
      return {
        ...comment,
        record: "project",
        recordId: projectId,
        type: "0",
        owner: userId,
      };
    });
    setPostComment(true);
  };

  if (!Object.keys(project).length)
    return (
      <div className="project-page-modern">
        <div className="page-container">
          <SideMenu
            user={user}
            setPreviewModernUI={setPreviewModernUI}
            useLocalRecentWork={true}
            setAuthentication={setAuthentication}
            setCheckingNewUserDone={setCheckingNewUserDone}
            workspace={workspace}
          />
          <main className="project-loading poppins-regular">
            Loading project…
          </main>
        </div>
      </div>
    );

  return (
    <div className="project-page-modern">
      <div className="page-container">
        <SideMenu
          user={user}
          setPreviewModernUI={setPreviewModernUI}
          useLocalRecentWork={true}
          setAuthentication={setAuthentication}
          setCheckingNewUserDone={setCheckingNewUserDone}
          workspace={workspace}
        />
        <main>
          <div className="project-topbar">
            {!prevPageIsTask ? (
              <Link
                to={`/auth/${user}/modern/workspace/${workspace}/projects`}
                className="back-link poppins-medium"
              >
                <IoArrowBack /> All projects
              </Link>
            ) : (
              <Link
                to={`/auth/${user}/modern/workspace/${workspace}/task/${taskId}`}
                className="back-link poppins-medium"
              >
                <IoArrowBack />{" "}
                {projectTasks.length > 0
                  ? projectTasks.filter((task) => task.task_id === taskId)[0]
                      .name
                  : "Loading ..."}
              </Link>
            )}
            <div className="project-actions">
              {project.state !== 1 && (
                <button onClick={() => updateProject({ state: 1 })}>
                  <BiReset /> Reset
                </button>
              )}
              {project.state === 1 && (
                <button onClick={() => updateProject({ state: 2 })}>
                  <GrFormClock /> Start
                </button>
              )}
              {project.state !== 3 && (
                <button
                  className="complete"
                  onClick={() => updateProject({ state: 3 })}
                >
                  <IoCheckmark /> Complete
                </button>
              )}
              <button
                className="delete"
                onClick={() =>
                  window.confirm("Delete this project?") &&
                  setProjectDeleted(true)
                }
              >
                <IoTrashOutline /> Delete
              </button>
            </div>
          </div>
          <article className="project-details-card">
            <header>
              <div className="project-heading">
                <p className={`project-state ${stateClass} poppins-semibold`}>
                  {stateLabel}
                </p>
                <h1
                  className={
                    "poppins-bold" + (projectNameWords > 5 ? " long-name" : "")
                  }
                  title={project.name}
                >
                  {project.name}
                </h1>
              </div>
              <p className="updated-at poppins-regular">
                Updated on{" "}
                {new Date(project.updated_on).toLocaleDateString("fr")} at{" "}
                {new Date(project.updated_on).toLocaleTimeString("fr")}
              </p>
            </header>
            <section className="project-meta poppins-regular">
              <div>
                <span>Owned by</span>
                <strong>
                  {project.owner === userId ? "Me" : project.owner || "Unknown"}
                </strong>
              </div>
              <div>
                <span>Deadline</span>
                <strong
                  className={
                    new Date() > deadline && project.state !== 3
                      ? "overdue"
                      : ""
                  }
                >
                  {deadline ? deadline.toLocaleDateString("fr") : "No deadline"}
                </strong>
              </div>
              <div>
                <span>Status</span>
                {editingField === "state" ? (
                  <select
                    value={draftValue}
                    onChange={(event) => setDraftValue(event.target.value)}
                  >
                    <option value="1">Not started</option>
                    <option value="2">In progress</option>
                    <option value="3">Completed</option>
                  </select>
                ) : (
                  <button
                    className={`state-button ${stateClass}`}
                    onClick={() => beginEdit("state", project.state)}
                  >
                    {stateLabel}
                    <MdOutlineEdit />
                  </button>
                )}
              </div>
            </section>
            <EditableSection
              label="Project name"
              field="name"
              value={project.name}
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
              multiline
              editingField={editingField}
              draftValue={draftValue}
              setDraftValue={setDraftValue}
              beginEdit={beginEdit}
              saveEdit={saveEdit}
              cancelEdit={() => setEditingField("")}
            />
            {editingField === "state" && (
              <div className="edit-actions state-edit">
                <button onClick={() => setEditingField("")}>Cancel</button>
                <button className="save" onClick={saveEdit}>
                  Save
                </button>
              </div>
            )}
          </article>
          <h3 className="project-tasks-section-title poppins-bold">
            Project tasks
          </h3>
          <article className="project-tasks">
            <table className="tasks">
              <thead>
                <tr>
                  <th className="poppins-semibold">Name</th>
                  <th className="poppins-semibold">State</th>
                  <th className="poppins-semibold">Priority</th>
                  <th className="poppins-semibold">Assigned to</th>
                  {/* <th className="poppins-semibold">Project</th> */}
                  <th className="poppins-semibold">Updated</th>
                  <th className="poppins-semibold">Created</th>
                </tr>
              </thead>
              <tbody>
                {projectTasks.map((task, index) => {
                  return (
                    <tr
                      className="project-task"
                      onClick={() => openTask(task.task_id)}
                      key={index}
                    >
                      <td className="poppins-regular name">
                        <span className={taskStates[task.state].class}>
                          <MdOutlineRadioButtonChecked />
                        </span>
                        {task.name}
                      </td>
                      <td
                        className={
                          "poppins-medium state " + taskStates[task.state].class
                        }
                      >
                        {taskStates[task.state].label}
                      </td>
                      <td className="poppins-regular">
                        {taskPriorities[task.priority].label}
                      </td>
                      <td className="poppins-regular">
                        {task.assigned_to === userId ? "Me" : ""}
                      </td>
                      {/* <td className="poppins-regular">{project.name}</td> */}
                      <td className="poppins-regular updated">
                        {new Date(task.updated_on).toLocaleString("fr")}
                      </td>
                      <td className="poppins-regular created">
                        {new Date(task.created_on).toLocaleString("fr")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </article>
          <div className="user-comments-section">
            <div className="user-comments">
              <textarea
                name="comment-input"
                className="comment-input poppins-regular"
                cols="148"
                rows="4"
                placeholder="Add your comment here ..."
                value={comment.comment}
                onChange={(e) =>
                  setComment({ ...comment, comment: e.target.value })
                }
              ></textarea>
              <div className="actions">
                <button
                  className="post-comment poppins-semibold"
                  onClick={() => postCommentFn()}
                >
                  Post
                </button>
              </div>
            </div>
          </div>
          <h3 className="poppins-semibold activity-log-title">Activity Log</h3>
          {activitiesAndComments.length !== 0 ? (
            <div className="poppins-regular user-activities">
              {activitiesAndComments.map((activity, index) => {
                return (
                  <div
                    key={index}
                    className={activity.activity_id ? "activity" : "comment"}
                  >
                    <div className="activity-header">
                      <p className="activity-user">
                        {activity.created_by === userId ? "Me" : "Other user"}
                      </p>
                      <div className="dot"></div>
                      <p className="activity-time">
                        {new Date(activity.created_on).toLocaleString()}
                      </p>
                    </div>
                    {activity.activity_id ? (
                      <div className="updates">
                        {activity.audits.map((audit, index) => {
                          return (
                            <div key={index} className="update">
                              <div className="field">
                                {fieldDiplayValues[audit.field].display}
                              </div>
                              {audit.type === "update" &&
                              audit.old_value !== "[No audit]" ? (
                                <div className="changes">
                                  <span className="new-value">
                                    {audit.field !== "workspace"
                                      ? audit.field !== "owner"
                                        ? audit.field !== "state"
                                          ? audit.new_value
                                          : ProjectStates[audit.new_value].value
                                        : audit.new_value === userId
                                          ? "Me"
                                          : ""
                                      : projectWorkspace.name}
                                  </span>{" "}
                                  was{" "}
                                  <span className="old-value">
                                    {audit.field !== "owner"
                                      ? audit.field !== "state"
                                        ? audit.old_value
                                        : ProjectStates[audit.old_value].value
                                      : audit.old_value === userId
                                        ? "Me"
                                        : ""}
                                  </span>
                                </div>
                              ) : audit.type === "update" &&
                                audit.old_value === "[No audit]" ? (
                                <div className="changes">
                                  <span className="new-value">
                                    {audit.field !== "workspace"
                                      ? audit.field !== "owner"
                                        ? audit.field !== "state"
                                          ? audit.new_value
                                          : ProjectStates[audit.new_value].value
                                        : audit.new_value === userId
                                          ? "Me"
                                          : ""
                                      : projectWorkspace.name}
                                  </span>
                                </div>
                              ) : (
                                <div className="insert">
                                  {audit.field !== "workspace"
                                    ? audit.field !== "owner"
                                      ? audit.field !== "state"
                                        ? audit.new_value
                                        : ProjectStates[audit.new_value].value
                                      : audit.new_value === userId
                                        ? "Me"
                                        : ""
                                    : projectWorkspace.name}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="comment-content">
                        <IconContext.Provider
                          value={{ color: "var(--primary-color)" }}
                        >
                          <FaRegCommentAlt />
                        </IconContext.Provider>
                        {activity.value}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : !userActivities.loaded || !userComments.loaded ? (
            <div
              style={{ textAlign: "center", paddingBlock: "8px" }}
              className="poppins-medium"
            >
              Loading user activities ...
            </div>
          ) : (
            <div
              style={{ textAlign: "center", paddingBlock: "8px" }}
              className="poppins-medium"
            >
              No activities
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function EditableSection({
  label,
  field,
  value,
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
          <button onClick={() => beginEdit(field, value)}>
            <MdOutlineEdit /> Edit
          </button>
        )}
      </div>
      {editing ? (
        <>
          <textarea
            rows={multiline ? 6 : 2}
            value={draftValue}
            onChange={(event) => setDraftValue(event.target.value)}
          />
          <div className="edit-actions">
            <button onClick={cancelEdit}>Cancel</button>
            <button className="save" onClick={saveEdit}>
              Save
            </button>
          </div>
        </>
      ) : (
        <p>{value || "No description provided."}</p>
      )}
    </section>
  );
}
