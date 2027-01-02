// Hooks
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";

// Icons
import { IconContext } from "react-icons/lib";
import { GrFormClock } from "react-icons/gr";
import { BiReset } from "react-icons/bi";
import { IoArrowBack, IoCheckmark, IoClose } from "react-icons/io5";
import {
  FaArrowLeft,
  FaFire,
  FaRegCommentAlt,
  FaRegComments,
  FaRegSnowflake,
} from "react-icons/fa";
import { RiAlarmWarningFill } from "react-icons/ri";
import { MdOutlineModeEdit } from "react-icons/md";
import { TbFolderFilled, TbSquareCheck } from "react-icons/tb";

// Components
import AuthHeader from "../../components/AuthHeader";
import { Link } from "react-router";

// Utils
import updatedMessageUtil from "../../../../utils/updatedMessageUtil";
import fetchUserTaskUtil from "./utils/fetchUserTaskUtil";
import updateTaskUtil from "./utils/updateTaskUtil";
import deleteTaskUtil from "./utils/deleteTaskUtil";
import getAccessTokenUtil from "./utils/getAccessTokenUtil";
import fetchLinkedProjectUtil from "./utils/fetchLinkedProjectUtil";
import fetchUserProjectsUtil from "./utils/fetchUserProjectsUtil";
import fetchUserActivitiesUtil from "../../utils/fetchUserActivitiesUtil";

// Styles
import "./Task.css";
import fetchTaskProjectsHistoryUtil from "./utils/fetchTaskProjectsHistoryUtil";
import postNewCommentUtil from "../utils/postNewCommentUtil";
import fetchUserCommentsUtil from "../../utils/fetchUserCommentsUtil";
import fetchTaskWorkspaceUtil from "./utils/fetchTaskWorkspaceUtil";

const fieldDiplayValues = {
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

export default function Task({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  task,
  setCheckingNewUserDone
}) {
  const [taskObject, setTaskObject] = useState({});
  const [taskUpdates, setTaskUpdates] = useState({});
  const [taskUpdated, setTaskUpdated] = useState({ counter: 0, update: false });
  const [taskDeleted, setTaskDeleted] = useState(false);
  const [editingShortDesciprtion, setEditingShortDescription] = useState(false);
  const [editedShortDescription, setEditedShortDescription] = useState("");
  const [tries, setTries] = useState(0);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    type: "",
  });
  const [loadTask, setLoadTask] = useState(0);
  const [updatedSuccessfully, setUpdatedSuccessfully] = useState(false);
  const [project, setProject] = useState({});
  const [projectFetched, setProjectFetched] = useState(false);
  const [taskFetched, setTasksFetched] = useState(false);
  const [loadProject, setLoadProject] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [editedDescription, setEditedDescription] = useState("");
  const [editingPriority, setEditingPriority] = useState(false);
  const [editedPriority, setEditedPriority] = useState(0);
  const [editingProject, setEditingProject] = useState(false);
  const [editedProject, setEditedProject] = useState("");
  const [userProjects, setUserProjects] = useState([]);
  const [loadProjects, setLoadProjects] = useState(false);
  const [theme, setTheme] = useState("");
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

  const [searchParams] = useSearchParams();
  const view = searchParams.get("view");
  const projectId = searchParams.get("project");

  const { token, sessionId, workspaceId } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

  useEffect(() => {
    const getUserTheme = async () => {
      const userTheme = await cookieStore.get("userTheme-" + userId);
      if (userTheme) {
        setTheme(userTheme.value);
      }
    };
    getUserTheme();
  }, []);

  useEffect(() => {
    fetchUserProjectsUtil(
      workspaceId,
      tokenValidated,
      setTokenValidated,
      user,
      sessionId,
      userId,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      setUserProjects,
    );
  }, [loadProjects]);

  useEffect(() => {
    if ((!taskUpdated.update && taskUpdated.counter === 0) || loadTask) {
      // fetchTaskAPI();
      fetchUserTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        task,
        workspaceId,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setTaskObject,
        setTokenValidated,
        setTasksFetched,
      );
    }
  }, [taskUpdated, loadTask]);

  useEffect(() => {
    if (taskFetched) {
      if (taskObject.project && taskObject.project !== "none") {
        setProjectFetched(false);
        fetchLinkedProjectUtil(
          taskObject.project,
          workspaceId,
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
          setProjectFetched,
        );
      } else {
        setProject(null);
        setProjectFetched(true);
      }
    }
    if (taskFetched) {
      fetchTaskWorkspaceUtil(
        user,
        sessionId,
        token,
        taskObject.workspace,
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
        task,
        workspaceId,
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
        task,
        workspaceId,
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
  }, [taskFetched, loadProject, taskUpdated]);

  useEffect(() => {
    if (fetchTaskWorkspace) {
      fetchTaskWorkspaceUtil(
        user,
        sessionId,
        token,
        taskObject.workspace,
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
    if (taskUpdated.update) {
      // updateTaskAPI();
      updateTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        task,
        workspaceId,
        taskUpdates,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setUpdatedSuccessfully,
        setTokenValidated,
      );
    }
  }, [taskUpdated]);

  useEffect(() => {
    if (updatedSuccessfully) {
      setTimeout(() => {
        setTaskUpdated({ counter: 0, update: false });
        setTaskUpdates({});
        setUpdatedSuccessfully(false);
      }, 250);
      fetchUserCommentsUtil(
        "task",
        task,
        workspaceId,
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
        task,
        workspaceId,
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
        workspaceId,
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

  let navigate = useNavigate();

  useEffect(() => {
    if (taskDeleted) {
      // deleteTaskAPI();
      deleteTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        task,
        workspaceId,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setTaskDeleted,
        setTokenValidated,
        navigate,
      );
    }
  }, [taskDeleted]);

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
        task,
        workspaceId,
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
    if (newAccessToken.counter > 0) {
      // getAccessTokenAPI();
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
        setFetchProjectsHistory,
        setFetchUserActivities,
        setFetchProjectsHistory,
        setPostComment,
        setFetchUserComments,
      );
    }
  }, [newAccessToken]);

  const startTask = () => {
    setTaskUpdates({ state: 2, updated_by: userId });
    setTaskUpdated({ counter: taskUpdated.counter + 1, update: true });
  };

  const completeTask = () => {
    setTaskUpdates({ state: 3, updated_by: userId });
    setTaskUpdated({ counter: taskUpdated.counter + 1, update: true });
  };

  const resetTask = () => {
    setTaskUpdates({ state: 1, updated_by: userId });
    setTaskUpdated({ counter: taskUpdated.counter + 1, update: true });
  };

  // console.log(taskObject.description);

  const deleteTask = () => {
    setTaskDeleted(true);
  };

  const editShortDescription = (taskShortDescription) => {
    setEditedShortDescription(taskShortDescription);
    setEditingShortDescription(true);
  };

  const confirmShortDescriptionEdit = () => {
    setEditingShortDescription(false);
    setTaskUpdates({
      short_description: editedShortDescription,
      updated_by: userId,
    });
    setTaskUpdated({ counter: taskUpdated.counter + 1, update: true });
  };

  const cancelShortDescriptionEdit = () => {
    setEditingShortDescription(false);
  };

  const editDescription = (taskDescription) => {
    setEditedDescription(taskDescription);
    setEditingDescription(true);
  };

  const confirmDescriptionEdit = () => {
    setEditingDescription(false);
    setTaskUpdates({
      description: editedDescription,
      updated_by: userId,
    });
    setTaskUpdated({ counter: taskUpdated.counter + 1, update: true });
  };

  const cancelDescriptionEdit = () => {
    setEditingDescription(false);
  };

  const editPriority = (taskPriority) => {
    setEditedPriority(taskPriority);
    setEditingPriority(true);
  };

  const confirmPriorityEdit = () => {
    setEditingPriority(false);
    setTaskUpdates({
      priority: editedPriority,
      updated_by: userId,
    });
    setTaskUpdated({ counter: taskUpdated.counter + 1, update: true });
  };

  const cancelPriorityEdit = () => {
    setEditingPriority(false);
  };

  const editProject = (taskProject) => {
    setEditedProject(taskProject);
    setEditingProject(true);
  };

  const confirmProjectEdit = () => {
    setEditingProject(false);
    setTaskUpdates({
      project: editedProject !== "" ? editedProject : null,
      updated_by: userId,
    });
    setTaskUpdated({ counter: taskUpdated.counter + 1, update: true });
  };

  const cancelProjectEdit = () => {
    setEditingProject(false);
  };

  const postCommentFn = () => {
    setComment((comment) => {
      return {
        ...comment,
        record: "task",
        recordId: task,
        type: "0",
        assigned_to: userId,
      };
    });
    setPostComment(true);
  };

  let updated = new Date(taskObject.updated_on);
  let updatedStatus = updatedMessageUtil(updated);

  return (
    <div
      className={
        "task-page" + (theme === "light" || theme === "" ? " light" : " dark")
      }
    >
      <div
        className={
          "auth-header-container" +
          (theme === "light" || theme === "" ? " light" : " dark")
        }
      >
        <AuthHeader
          user={user}
          setAuthentication={setAuthentication}
          setPreviewModernUI={setPreviewModernUI}
          setCheckingNewUserDone={setCheckingNewUserDone}
          theme={theme}
        />
      </div>
      <div className="container">
        {Object.keys(taskObject).length === 0 ? (
          <div className="loading-task poppins-regular">
            Loading task content ...
          </div>
        ) : (
          <div className="task">
            {/* <button className="show-hide-comments poppins-regular">
              <IconContext.Provider
                value={{
                  style: {
                    color: "var(--primary-color)",
                    fontSize: "20px",
                  },
                }}
              >
                <FaRegComments />
              </IconContext.Provider>
            </button> */}
            <div className="task-header">
              <div className="left">
                <h5 className="task-icon poppins-semibold">
                  <IconContext.Provider
                    value={{
                      style: {
                        color:
                          theme === "light" || theme === ""
                            ? "var(--primary-color)"
                            : "var(--primary-color-dark)",
                        fontSize: "28px",
                      },
                    }}
                  >
                    <TbSquareCheck />
                  </IconContext.Provider>
                </h5>
                <h2 className="task-title poppins-bold">{taskObject.name}</h2>
                <h5
                  className={
                    "task-state poppins-semibold" +
                    (taskObject.state === 1
                      ? " to-do-state"
                      : taskObject.state === 2
                        ? " doing-state"
                        : " done-state")
                  }
                >
                  <span
                    className={
                      "state" +
                      (taskObject.state === 1
                        ? " to-do"
                        : taskObject.state === 2
                          ? " doing"
                          : " done")
                    }
                  ></span>
                  {taskObject.state === 1
                    ? "To do"
                    : taskObject.state === 2
                      ? "Doing"
                      : "Done"}
                </h5>
              </div>
              <div className="right">
                <div className="task-actions">
                  {taskObject.state !== 1 ? (
                    <button
                      className="reset-task poppins-regular"
                      onClick={() => resetTask()}
                    >
                      <IconContext.Provider
                        value={{
                          style: {
                            color:
                              theme === "light" || theme === ""
                                ? "rgb(45, 180, 245)"
                                : "rgb(45, 200, 255)",
                            fontSize: "24px",
                          },
                        }}
                      >
                        <BiReset />
                        <span>To do</span>
                      </IconContext.Provider>
                    </button>
                  ) : (
                    ""
                  )}
                  {taskObject.state === 1 ? (
                    <button
                      className="start-task poppins-regular"
                      onClick={() => startTask()}
                    >
                      <IconContext.Provider
                        value={{
                          style: {
                            color:
                              theme === "light" || theme === ""
                                ? "rgb(245, 200, 45)"
                                : "rgb(255, 215, 65)",
                            fontSize: "24px",
                          },
                        }}
                      >
                        <GrFormClock />
                        <span>Doing</span>
                      </IconContext.Provider>
                    </button>
                  ) : (
                    ""
                  )}
                  {taskObject.state !== 3 ? (
                    <button
                      className="complete-task poppins-regular"
                      onClick={() => completeTask()}
                    >
                      <IconContext.Provider
                        value={{
                          style: {
                            color:
                              theme === "light" || theme === ""
                                ? "rgb(0, 200, 45)"
                                : "rgb(25, 255, 65)",
                            fontSize: "24px",
                          },
                        }}
                      >
                        <IoCheckmark />
                        <span>Done</span>
                      </IconContext.Provider>
                    </button>
                  ) : (
                    ""
                  )}
                  <button
                    className="delete-task poppins-regular"
                    onClick={() => deleteTask()}
                  >
                    <IconContext.Provider
                      value={{
                        style: {
                          color:
                            theme === "" || theme === ""
                              ? "rgb(225, 0, 45)"
                              : "rgb(255, 20, 65)",
                          fontSize: "24px",
                        },
                      }}
                    >
                      <IoClose />
                      <span>Delete</span>
                    </IconContext.Provider>
                  </button>
                </div>
              </div>
            </div>
            <div className="task-body">
              <div className="task-info">
                <div className="left">
                  <div className="assigned-to poppins-regular">
                    <span className="assigned-to-label">Assigned to</span>
                    <span className="assigned-to-value">
                      {taskObject.assigned_to === userId
                        ? "you"
                        : taskObject.assigned_to}
                    </span>
                  </div>
                  <div className="priority poppins-regular">
                    <span className="priority-label">Priority</span>
                    {!editingPriority ? (
                      <div
                        className="priority-value"
                        onClick={() => editPriority()}
                      >
                        <IconContext.Provider
                          value={{
                            style: {
                              color:
                                taskObject.priority === 1
                                  ? theme === "light" || theme === ""
                                    ? "rgb(245, 0, 45)"
                                    : "rgb(255, 20, 65)"
                                  : taskObject.priority === 2
                                    ? theme === "light" || theme === ""
                                      ? "rgb(245, 120, 0)"
                                      : "rgb(255, 145, 20)"
                                    : theme === "light" || theme === ""
                                      ? "rgb(0, 120, 245)"
                                      : "rgb(0, 145, 255)",
                            },
                          }}
                        >
                          {taskObject.priority === 1 ? (
                            <RiAlarmWarningFill className="priority-icon" />
                          ) : taskObject.priority === 2 ? (
                            <FaFire className="priority-icon" />
                          ) : (
                            <FaRegSnowflake className="priority-icon" />
                          )}
                        </IconContext.Provider>
                        {taskObject.priority === 1
                          ? " High"
                          : taskObject.priority === 2
                            ? " Medium"
                            : " Low"}
                      </div>
                    ) : (
                      <div className="editing-priority">
                        <select
                          className="editing-priority-select"
                          onChange={(event) =>
                            setEditedPriority(Number(event.target.value))
                          }
                          value={editedPriority}
                        >
                          <option value="1">High</option>
                          <option value="2">Medium</option>
                          <option value="3">Low</option>
                        </select>
                        <input
                          type="button"
                          value="Cancel"
                          onClick={() => cancelPriorityEdit()}
                          className="poppins-regular"
                        />
                        <input
                          type="button"
                          value="Confirm"
                          onClick={() => confirmPriorityEdit()}
                          className="poppins-regular"
                        />
                      </div>
                    )}
                  </div>
                  <div className="project poppins-regular">
                    <span className="project-label">Project</span>
                    {!editingProject ? (
                      project?.name ? (
                        <div className="project-value">
                          <IconContext.Provider
                            value={{
                              style: {
                                color:
                                  theme === "light" || theme === ""
                                    ? "var(--primary-color)"
                                    : "var(--primary-color-dark)",
                                fontSize: "18px",
                              },
                            }}
                          >
                            <TbFolderFilled />
                          </IconContext.Provider>
                          <Link
                            to={
                              view
                                ? `/auth/${user}/classic/project/${taskObject.project}?task=${taskObject.task_id}?view=${view}`
                                : `/auth/${user}/classic/project/${taskObject.project}?task=${taskObject.task_id}`
                            }
                            className="project-link"
                          >
                            {project.name}
                          </Link>
                        </div>
                      ) : (
                        <div className="project-value">
                          {projectFetched ? "No project" : "Loading ..."}
                        </div>
                      )
                    ) : (
                      <div className="editing-project">
                        <select
                          className="editing-project-select"
                          onChange={(event) =>
                            setEditedProject(event.target.value)
                          }
                          value={editedProject}
                        >
                          <option value="">-- No project --</option>
                          {userProjects.map((project) => {
                            return (
                              <option value={project.project_id}>
                                {project.name}
                              </option>
                            );
                          })}
                        </select>
                        <input
                          type="button"
                          value="Cancel"
                          onClick={() => cancelProjectEdit()}
                          className="poppins-regular"
                        />
                        <input
                          type="button"
                          value="Confirm"
                          onClick={() => confirmProjectEdit()}
                          className="poppins-regular"
                        />
                      </div>
                    )}
                    <button
                      className="edit-project"
                      onClick={() => editProject(taskObject.project)}
                    >
                      <IconContext.Provider
                        value={{ style: { fontSize: "16px" } }}
                      >
                        <MdOutlineModeEdit />
                      </IconContext.Provider>
                      Edit
                    </button>
                  </div>
                </div>
                <div className="right">
                  <div className="updated poppins-regular">{updatedStatus}</div>
                </div>
              </div>
              <div>
                <span className="short-description-label poppins-semibold">
                  Short description
                </span>
                {!editingShortDesciprtion ? (
                  <div className="task-short-description poppins-regular">
                    {taskObject.short_description}
                  </div>
                ) : (
                  <div className="editing-short-description">
                    <input
                      type="text"
                      name="editing-short-description"
                      className="editing-short-description-input poppins-regular"
                      value={editedShortDescription}
                      onChange={(event) => {
                        setEditedShortDescription(event.target.value);
                      }}
                    />
                    <div className="buttons">
                      <input
                        type="button"
                        value="Update"
                        className="update-task"
                        onClick={() => confirmShortDescriptionEdit()}
                      />
                      <input
                        type="button"
                        value="Cancel"
                        className="cancel-update-task"
                        onClick={() => cancelShortDescriptionEdit()}
                      />
                    </div>
                  </div>
                )}
                {!editingShortDesciprtion ? (
                  <div className="edit-short-description">
                    <button
                      className="edit poppins-regular"
                      onClick={() =>
                        editShortDescription(taskObject.short_description)
                      }
                    >
                      <IconContext.Provider
                        value={{ style: { fontSize: "16px" } }}
                      >
                        <MdOutlineModeEdit />
                      </IconContext.Provider>
                      Edit
                    </button>
                  </div>
                ) : (
                  ""
                )}
              </div>
              <div>
                <span className="description-label poppins-semibold">
                  Description
                </span>
                {!editingDescription ? (
                  <div
                    className={
                      "task-description poppins-regular" +
                      (taskObject.description ? " visible" : "")
                    }
                  >
                    {taskObject.description}
                  </div>
                ) : (
                  <div className="editing-description">
                    <input
                      type="text"
                      name="editing-description"
                      className="editing-description-input poppins-regular"
                      value={editedDescription}
                      onChange={(event) => {
                        setEditedDescription(event.target.value);
                      }}
                    />
                    <div className="buttons">
                      <input
                        type="button"
                        value="Update"
                        className="update-task"
                        onClick={() => confirmDescriptionEdit()}
                      />
                      <input
                        type="button"
                        value="Cancel"
                        className="cancel-update-task"
                        onClick={() => cancelDescriptionEdit()}
                      />
                    </div>
                  </div>
                )}
                {!editingDescription ? (
                  <div className="edit-description">
                    <button
                      className="edit poppins-regular"
                      onClick={() => editDescription(taskObject.description)}
                    >
                      <IconContext.Provider
                        value={{ style: { fontSize: "16px" } }}
                      >
                        <MdOutlineModeEdit />
                      </IconContext.Provider>
                      Edit
                    </button>
                  </div>
                ) : (
                  ""
                )}
              </div>
            </div>
            <div className="user-comments-section">
              <div className="user-comments">
                <textarea
                  name="comment-input"
                  className="comment-input poppins-regular"
                  cols="140"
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
            <h3 className="poppins-semibold activity-log-title">
              Activity Log
            </h3>
            {activitiesAndComments.length !== 0 ? (
              <div className="poppins-regular user-activities">
                {activitiesAndComments.map((activity, index) => {
                  return (
                    <div
                      key={index}
                      className={activity.activity_id ? "activity" : "comment"}
                    >
                      <div className={"activity-header"}>
                        <p className="activity-user">
                          {activity.created_by === userId ? "Me" : "Other user"}
                        </p>
                        <span className="at poppins-semibold">@</span>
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
                                      {audit.field !== "assigned_to"
                                        ? audit.field !== "state"
                                          ? audit.field !== "priority"
                                            ? audit.field !== "project"
                                              ? audit.new_value === null ||
                                                audit.new_value === ""
                                                ? "Empty"
                                                : audit.new_value
                                              : audit.new_value !== null
                                                ? project.name
                                                : "Empty"
                                            : TaskPriorities[audit.new_value]
                                                .value
                                          : TaskStates[audit.new_value].value
                                        : audit.new_value === userId
                                          ? "Me"
                                          : "Other user"}
                                    </span>{" "}
                                    was{" "}
                                    <span className="old-value">
                                      {audit.field !== "assigned_to"
                                        ? audit.field !== "state"
                                          ? audit.field !== "priority"
                                            ? audit.field !== "project"
                                              ? audit.old_value === null ||
                                                audit.old_value === ""
                                                ? "Empty"
                                                : audit.old_value
                                              : audit.old_value !== null
                                                ? projectsHistory[
                                                    audit.old_value
                                                  ]
                                                : "Empty"
                                            : TaskPriorities[audit.old_value]
                                                .value
                                          : TaskStates[audit.old_value].value
                                        : audit.old_value === userId
                                          ? "Me"
                                          : "Other user"}
                                    </span>
                                  </div>
                                ) : audit.type === "update" &&
                                  audit.old_value === "[No audit]" ? (
                                  <div className="changes">
                                    <span className="new-value">
                                      {audit.field !== "assigned_to"
                                        ? audit.field !== "state"
                                          ? audit.field !== "priority"
                                            ? audit.field !== "project"
                                              ? audit.new_value === null ||
                                                audit.new_value === ""
                                                ? "Empty"
                                                : audit.new_value
                                              : audit.new_value !== null
                                                ? project.name
                                                : "Empty"
                                            : TaskPriorities[audit.new_value]
                                                .value
                                          : TaskStates[audit.new_value].value
                                        : audit.new_value === userId
                                          ? "Me"
                                          : "Other user"}
                                    </span>
                                  </div>
                                ) : (
                                  <div className="insert">
                                    {audit.field !== "workspace"
                                      ? audit.field !== "assigned_to"
                                        ? audit.field !== "state"
                                          ? audit.field !== "priority"
                                            ? audit.field !== "project"
                                              ? audit.new_value
                                              : project.project_id ===
                                                  audit.new_value
                                                ? project.name
                                                : projectsHistory[
                                                    audit.new_value
                                                  ]
                                            : TaskPriorities[audit.new_value]
                                                .value
                                          : TaskStates[audit.new_value].value
                                        : audit.new_value === userId
                                          ? "Me"
                                          : "Other user"
                                      : taskWorkspace.name}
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
                Loading user activities & comments ...
              </div>
            ) : (
              <div
                style={{ textAlign: "center", paddingBlock: "8px" }}
                className="poppins-medium"
              >
                No activities
              </div>
            )}
            <div className="links poppins-regular">
              <Link
                to={
                  view
                    ? view === "dashboard"
                      ? `/auth/${user}/classic/workspace/${workspaceId}/dashboard`
                      : `/auth/${user}/classic/workspace/${workspaceId}/tasks?view=${view}`
                    : projectId
                      ? `/auth/${user}/classic/workspace/${workspaceId}/project/${projectId}`
                      : `/auth/${user}/classic/workspace/${workspaceId}/dashboard`
                }
              >
                <IconContext.Provider
                  value={{
                    style: {
                      color:
                        theme === "light" || theme === ""
                          ? "var(--primary-color)"
                          : "var(--secondary-color-dark)",
                    },
                  }}
                >
                  <IoArrowBack />
                </IconContext.Provider>
                {/* TODO: Make the animation of this link similar to the one in the Sign in page */}
                <span>Go back</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
