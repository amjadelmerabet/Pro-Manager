import { useEffect, useState } from "react";
import fetchUserWorkspaceUtil from "./utils/fetchUserWorkspaceUtil";
import getNewAccessTokenUtil from "./utils/getNewAccessTokenUtil";
import AuthHeader from "../../components/AuthHeader";
import { IconContext } from "react-icons";
import { TbCube, TbCube3dSphere, TbSquareCheck } from "react-icons/tb";
import updatedMessageUtil from "../../../../utils/updatedMessageUtil";

import "./Workspace.css";
import updateWorkspaceUtil from "./utils/updateWorkspaceUtil";
import activateWorkspaceUtil from "./utils/activateWorkspaceUtil";
import { Link, useNavigate } from "react-router";
import { IoArrowBack } from "react-icons/io5";
import fetchWorkspaceStatsUtil from "./utils/fetchWorkspaceStatsUtil";

export default function Workspace({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  workspace,
  setCheckingNewUserDone,
}) {
  const [workspaceObject, setWorkspaceObject] = useState({});
  const [workspaceFetched, setWorkspaceFetched] = useState(false);
  const [fetchWorkspace, setFetchWorkspace] = useState(0);
  const [tries, setTries] = useState(0);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    action: "",
  });
  const [workspaceUpdates, setWorkspaceUpdates] = useState({});
  const [updateWorkspace, setUpdateWorkspace] = useState(0);
  const [workspaceUpdated, setWorkspaceUpdated] = useState(0);
  const [activateWorkspace, setActivateWorkspace] = useState(false);
  const [workspaceActivated, setWorkspaceActivated] = useState(false);
  const [theme, setTheme] = useState("");
  const [workspaceRawStats, setWorkspaceRawStats] = useState({});
  const [workspaceStatsFetched, SetWorkspaceStatsFetched] = useState(false);
  const [workspaceStats, setWorkspaceStats] = useState({
    projects: {
      total: 0,
      active: 0,
      archived: 0,
      states: {
        1: 0,
        2: 0,
        3: 0,
      },
      overdue: 0,
    },
    tasks: {
      total: 0,
      active: 0,
      archived: 0,
      states: {
        1: 0,
        2: 0,
        3: 0,
      },
    },
  });

  const { sessionId, token, workspaceId } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

  let navigate = useNavigate();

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
    if (workspaceActivated) {
      setFetchWorkspace(fetchWorkspace + 1);
      setTimeout(() => {
        navigate(
          `/auth/${user}/classic/workspace/${workspace}/workspace/${workspace}`,
        );
      }, 50);
      const authUser = JSON.parse(sessionStorage.getItem("authUser"));
      authUser.workspaceId = workspace;
      sessionStorage.setItem("authUser", JSON.stringify(authUser));
    }
  }, [workspaceActivated]);

  useEffect(() => {
    fetchUserWorkspaceUtil(
      workspace,
      user,
      sessionId,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      tokenValidated,
      setTokenValidated,
      setWorkspaceFetched,
      setWorkspaceObject,
    );
  }, [fetchWorkspace]);

  useEffect(() => {
    if (workspaceFetched) {
      fetchWorkspaceStatsUtil(
        workspace,
        user,
        sessionId,
        token,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        setWorkspaceRawStats,
        SetWorkspaceStatsFetched,
      );
    }
  }, [workspaceFetched]);

  useEffect(() => {
    if (workspaceStatsFetched) {
      let stats = {
        projects: {
          total: 0,
          active: 0,
          archived: 0,
          states: {
            1: 0,
            2: 0,
            3: 0,
          },
          overdue: workspaceRawStats.projects.overdue[0].count,
        },
        tasks: {
          total: 0,
          active: 0,
          archived: 0,
          states: {
            1: 0,
            2: 0,
            3: 0,
          },
        },
      };
      if (workspaceRawStats.projects.active.length > 0) {
        const states = ["1", "2", "3"];
        states.forEach((state) => {
          const stateInfo = workspaceRawStats.projects.states.filter((item) => {
            if (item.state === Number(state)) {
              return item;
            }
          });
          if (stateInfo.length === 1) {
            stats.projects.states[state] = stateInfo[0].count;
          }
        });
        const activeInfo = workspaceRawStats.projects.active.filter((item) => {
          if (item.active) {
            return item;
          }
        });
        if (activeInfo.length === 1) {
          stats.projects.active = activeInfo[0].count;
        }
        const archivedInfo = workspaceRawStats.projects.active.filter(
          (item) => {
            if (!item.active) {
              return item;
            }
          },
        );
        if (archivedInfo.length === 1) {
          stats.projects.active = archivedInfo[0].count;
        }
        stats.projects.total =
          Number(stats.projects.active) + Number(stats.projects.archived);
      }
      if (workspaceRawStats.tasks.active.length > 0) {
        const states = ["1", "2", "3"];
        states.forEach((state) => {
          const stateInfo = workspaceRawStats.tasks.states.filter((item) => {
            if (item.state === Number(state)) {
              return item;
            }
          });
          if (stateInfo.length === 1) {
            stats.tasks.states[state] = stateInfo[0].count;
          }
        });
        const activeInfo = workspaceRawStats.tasks.active.filter((item) => {
          if (item.active) {
            return item;
          }
        });
        if (activeInfo.length === 1) {
          stats.tasks.active = activeInfo[0].count;
        }
        const archivedInfo = workspaceRawStats.tasks.active.filter((item) => {
          if (!item.active) {
            return item;
          }
        });
        if (archivedInfo.length === 1) {
          stats.tasks.archived = archivedInfo[0].count;
        }
        stats.tasks.total =
          Number(stats.tasks.active) + Number(stats.tasks.archived);
      }
      setWorkspaceStats(stats);
    }
  }, [workspaceStatsFetched]);

  useEffect(() => {
    if (updateWorkspace > 0) {
      updateWorkspaceUtil(
        user,
        workspace,
        workspaceUpdates,
        token,
        sessionId,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        workspaceUpdated,
        setWorkspaceUpdated,
      );
    }
  }, [updateWorkspace]);

  useEffect(() => {
    if (activateWorkspace) {
      activateWorkspaceUtil(
        workspace,
        user,
        token,
        sessionId,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        setWorkspaceActivated,
      );
    }
  }, [activateWorkspace]);

  useEffect(() => {
    if (newAccessToken.counter > 0) {
      getNewAccessTokenUtil(
        user,
        userId,
        sessionId,
        setTokenValidated,
        setTries,
        newAccessToken,
        fetchWorkspace,
        setFetchWorkspace,
      );
    }
  }, [newAccessToken]);

  const activateWorkspaceFn = () => {
    setActivateWorkspace(true);
  };

  return (
    <div
      className={
        "workspace-page" + (theme === "light" || !theme ? " light" : " dark")
      }
    >
      <div
        className={
          "auth-header-container" +
          (theme === "light" || !theme ? " light" : " dark")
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
        <div className="workspace-header">
          <div className="left">
            <div className="workspace-icon">
              <IconContext.Provider
                value={{
                  style: {
                    color:
                      theme === "light" || !theme
                        ? "var(--primary-color)"
                        : "#90e0ef",
                    fontSize: "28px",
                  },
                }}
              >
                <TbCube />
              </IconContext.Provider>
            </div>
            <h2 className="workspace-name poppins-bold">
              {workspaceObject.name}
            </h2>
            {workspaceObject.active ? (
              <div className="state active poppins-medium">
                <span className="dot"></span>Active
              </div>
            ) : (
              <div className="state poppins-medium">
                <span className="dot"></span>Inactive
              </div>
            )}
          </div>
          <div className="right">
            {!workspaceObject.active ? (
              <button
                className="set-active poppins-medium"
                onClick={() => activateWorkspaceFn()}
              >
                <IconContext.Provider
                  value={{
                    style: { color: "rgb(85, 200, 165)", fontSize: "24px" },
                  }}
                >
                  <TbCube3dSphere />
                </IconContext.Provider>
                <span>Set Active</span>
              </button>
            ) : (
              ""
            )}
          </div>
        </div>
        <div className="workspace-body">
          <div className="workspace-info poppins-regular">
            <div className="left">
              Owned by {workspaceObject.owner === userId ? "You" : ""}
            </div>
            <div className="right">
              <span className="updated">
                Updated{" "}
                {updatedMessageUtil(new Date(workspaceObject.updated_on))}
              </span>
            </div>
          </div>
          <div className="workspace-content">
            <label htmlFor="description" className="poppins-semibold">
              Description
            </label>
            <div className="description poppins-regular">
              {workspaceObject.description}
            </div>
          </div>
        </div>
        <div className="workspace-details poppins-regular">
          <div className="projects-section">
            <div className="heading">
              <span className="section-icon" aria-hidden="true">
                <TbCube />
              </span>
              <h2 className="section-title projects">Projects</h2>
              <span className="total poppins-semibold">
                {workspaceStats.projects.total}
              </span>
            </div>
            <div>
              <div className="widget active-projects">
                <h3 className="title poppins-medium">Active</h3>
                <div className="value poppins-bold">
                  {workspaceStats.projects.active}
                </div>
              </div>
              <div className="widget overdue-projects">
                <h3 className="title poppins-medium">Overdue</h3>
                <div className="value poppins-bold">
                  {workspaceStats.projects.overdue}
                </div>
              </div>
              <div className="widget not-started">
                <h3 className="title poppins-medium">Not started</h3>
                <div className="value poppins-bold">
                  {workspaceStats.projects.states["1"]}
                </div>
              </div>
              <div className="widget in-progress">
                <h3 className="title poppins-medium">In progress</h3>
                <div className="value poppins-bold">
                  {workspaceStats.projects.states["2"]}
                </div>
              </div>
              <div className="widget completed">
                <h3 className="title poppins-medium">Completed</h3>
                <div className="value poppins-bold">
                  {workspaceStats.projects.states["3"]}
                </div>
              </div>
              <div className="widget archived">
                <h3 className="title poppins-medium">Archived</h3>
                <div className="value poppins-bold">
                  {workspaceStats.projects.archived}
                </div>
              </div>
            </div>
          </div>
          <div className="tasks-section">
            <div className="heading">
              <span className="section-icon" aria-hidden="true">
                <TbSquareCheck />
              </span>
              <h2 className="section-title tasks">Tasks</h2>
              <span className="total poppins-semibold">
                {workspaceStats.tasks.total}
              </span>
            </div>
            <div>
              <div className="widget active-tasks">
                <h3 className="title poppins-medium">Active</h3>
                <div className="value poppins-bold">
                  {workspaceStats.tasks.active}
                </div>
              </div>
              {/* <div className="widget overdue-tasks">
                <h3 className="title poppins-medium">Overdue</h3>
                <div className="value poppins-bold">0</div>
              </div> */}
              <div className="widget to-do">
                <h3 className="title poppins-medium">To do</h3>
                <div className="value poppins-bold">
                  {workspaceStats.tasks.states["1"]}
                </div>
              </div>
              <div className="widget doing">
                <h3 className="title poppins-medium">Doing</h3>
                <div className="value poppins-bold">
                  {workspaceStats.tasks.states["2"]}
                </div>
              </div>
              <div className="widget done">
                <h3 className="title poppins-medium">Done</h3>
                <div className="value poppins-bold">
                  {workspaceStats.tasks.states["3"]}
                </div>
              </div>
              <div className="widget archived">
                <h3 className="title poppins-medium">Archived</h3>
                <div className="value poppins-bold">
                  {workspaceStats.tasks.archived}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="links poppins-regular">
          <Link
            to={`/auth/${user}/classic/workspace/${workspaceId}/workspaces`}
          >
            <IconContext.Provider
              value={{
                style: {
                  color:
                    theme === "light"
                      ? "var(--primary-primary)"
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
    </div>
  );
}
