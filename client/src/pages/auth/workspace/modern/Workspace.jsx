import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { IoArrowBack } from "react-icons/io5";
import {
  TbArchive,
  TbCube,
  TbCube3dSphere,
  TbProgress,
  TbChecklist,
  TbCircleCheck,
  TbClockHour4,
  TbPlayerStop,
  TbFolders,
} from "react-icons/tb";
import SideMenu from "../../dashboard/modern/components/SideMenu";
import fetchUserWorkspaceUtil from "../classic/utils/fetchUserWorkspaceUtil";
import activateWorkspaceUtil from "../classic/utils/activateWorkspaceUtil";
import getNewAccessTokenUtil from "../classic/utils/getNewAccessTokenUtil";
import fetchWorkspaceStatsUtil from "../classic/utils/fetchWorkspaceStatsUtil";
import updatedMessageUtil from "../../../../utils/updatedMessageUtil";
import "./Workspace.css";

export default function Workspace({
  user,
  userId,
  workspace,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const navigate = useNavigate();
  const [workspaceObject, setWorkspaceObject] = useState(null);
  const [workspaceFetched, setWorkspaceFetched] = useState(false);
  const [fetchWorkspace, setFetchWorkspace] = useState(0);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [tries, setTries] = useState(0);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    action: "",
  });
  const [activateWorkspace, setActivateWorkspace] = useState(0);
  const [workspaceActivated, setWorkspaceActivated] = useState(false);
  const [workspaceRawStats, setWorkspaceRawStats] = useState(null);
  const [workspaceStatsFetched, setWorkspaceStatsFetched] = useState(false);
  const [workspaceStats, setWorkspaceStats] = useState({
    projects: {
      total: 0,
      active: 0,
      archived: 0,
      overdue: 0,
      states: { 1: 0, 2: 0, 3: 0 },
    },
    tasks: {
      total: 0,
      active: 0,
      archived: 0,
      states: { 1: 0, 2: 0, 3: 0 },
    },
  });
  const { token, sessionId, workspaceId } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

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
    if (activateWorkspace > 0)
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
  }, [activateWorkspace]);

  useEffect(() => {
    if (newAccessToken.counter > 0)
      getNewAccessTokenUtil(
        user,
        userId,
        sessionId,
        setTokenValidated,
        setTries,
        newAccessToken,
        fetchWorkspace,
        setFetchWorkspace,
        activateWorkspace,
        setActivateWorkspace,
      );
  }, [newAccessToken]);

  useEffect(() => {
    if (workspaceActivated) {
      const authUser = JSON.parse(sessionStorage.getItem("authUser"));
      authUser.workspaceId = workspace;
      sessionStorage.setItem("authUser", JSON.stringify(authUser));
      setFetchWorkspace((value) => value + 1);
      setTimeout(() => {
        navigate(
          `/auth/${user}/modern/workspace/${workspace}/workspace/${workspace}`,
        );
      }, 50);
    }
  }, [workspaceActivated]);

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
        setWorkspaceStatsFetched,
      );
    }
  }, [workspaceFetched]);

  useEffect(() => {
    if (!workspaceStatsFetched || !workspaceRawStats) return;

    const getCount = (items, predicate) => {
      if (!Array.isArray(items)) return 0;
      const item = predicate ? items.find(predicate) : items[0];
      return Number(item?.count ?? 0);
    };

    const projectActive = getCount(
      workspaceRawStats.projects?.active,
      (item) => item.active,
    );
    const projectArchived = getCount(
      workspaceRawStats.projects?.active,
      (item) => !item.active,
    );
    const taskActive = getCount(
      workspaceRawStats.tasks?.active,
      (item) => item.active,
    );
    const taskArchived = getCount(
      workspaceRawStats.tasks?.active,
      (item) => !item.active,
    );

    const getStateCount = (items, state) =>
      getCount(items, (item) => item.state === Number(state));

    setWorkspaceStats({
      projects: {
        total: projectActive + projectArchived,
        active: projectActive,
        archived: projectArchived,
        overdue: getCount(workspaceRawStats.projects?.overdue),
        states: {
          1: getStateCount(workspaceRawStats.projects?.states, 1),
          2: getStateCount(workspaceRawStats.projects?.states, 2),
          3: getStateCount(workspaceRawStats.projects?.states, 3),
        },
      },
      tasks: {
        total: taskActive + taskArchived,
        active: taskActive,
        archived: taskArchived,
        states: {
          1: getStateCount(workspaceRawStats.tasks?.states, 1),
          2: getStateCount(workspaceRawStats.tasks?.states, 2),
          3: getStateCount(workspaceRawStats.tasks?.states, 3),
        },
      },
    });
  }, [workspaceStatsFetched, workspaceRawStats]);

  return (
    <div className="workspace-page-modern">
      <div className="page-container">
        <SideMenu
          user={user}
          setPreviewModernUI={setPreviewModernUI}
          useLocalRecentWork={true}
          setAuthentication={setAuthentication}
          setCheckingNewUserDone={setCheckingNewUserDone}
          workspace={workspaceId}
        />
        <main>
          <div className="workspace-topbar">
            <Link
              className="back-link poppins-medium"
              to={`/auth/${user}/modern/workspace/${workspaceId}/workspaces`}
            >
              <IoArrowBack /> All workspaces
            </Link>
            {workspaceObject && !workspaceObject.active && (
              <button
                className="activate-button poppins-medium"
                onClick={() => setActivateWorkspace((value) => value + 1)}
              >
                <TbCube3dSphere /> Set active
              </button>
            )}
          </div>
          {!workspaceFetched ? (
            <div className="workspace-loading poppins-regular">
              Loading workspace…
            </div>
          ) : !workspaceObject ? (
            <div className="workspace-loading poppins-regular">
              Workspace not found.
            </div>
          ) : (
            <section className="workspace-details-card">
              <header>
                <div className="workspace-heading">
                  <span className="workspace-icon">
                    <TbCube />
                  </span>
                  <div>
                    <p className="eyebrow poppins-medium">Workspace</p>
                    <h1 className="poppins-bold">{workspaceObject.name}</h1>
                  </div>
                </div>
                <span
                  className={
                    "workspace-status poppins-medium" +
                    (workspaceObject.active ? " active" : "")
                  }
                >
                  {workspaceObject.active ? "Active" : "Inactive"}
                </span>
              </header>
              <div className="workspace-info poppins-regular">
                <span>
                  Owned by{" "}
                  <strong>
                    {workspaceObject.owner === userId ? "You" : "—"}
                  </strong>
                </span>
                <span>
                  Updated{" "}
                  <strong>
                    {updatedMessageUtil(new Date(workspaceObject.updated_on))}
                  </strong>
                </span>
              </div>
              <section className="workspace-description-section">
                <h2 className="poppins-semibold">Description</h2>
                <p className="poppins-regular">
                  {workspaceObject.description || "No description added."}
                </p>
              </section>
              <section className="workspace-stats-section">
                <div className="workspace-stats-heading">
                  <div>
                    <p className="eyebrow poppins-medium">Overview</p>
                    <h2 className="poppins-semibold">Projects &amp; tasks</h2>
                  </div>
                </div>

                <div className="workspace-stats-grid">
                  <article className="stats-group projects-stats">
                    <header className="stats-group-header">
                      <div className="stats-group-icon">
                        <TbFolders />
                      </div>
                      <div>
                        <p className="poppins-medium">Projects</p>
                        <strong className="poppins-bold">
                          {workspaceStats.projects.total}
                        </strong>
                      </div>
                    </header>
                    <div className="stats-widgets">
                      <div className="stats-widget">
                        <TbProgress />
                        <span className="poppins-medium">Active</span>
                        <strong className="poppins-bold">{workspaceStats.projects.active}</strong>
                      </div>
                      <div className="stats-widget overdue">
                        <TbClockHour4 />
                        <span className="poppins-medium">Overdue</span>
                        <strong className="poppins-bold">{workspaceStats.projects.overdue}</strong>
                      </div>
                      <div className="stats-widget">
                        <TbPlayerStop />
                        <span className="poppins-medium">Not started</span>
                        <strong className="poppins-bold">{workspaceStats.projects.states[1]}</strong>
                      </div>
                      <div className="stats-widget">
                        <TbProgress />
                        <span className="poppins-medium">In progress</span>
                        <strong className="poppins-bold">{workspaceStats.projects.states[2]}</strong>
                      </div>
                      <div className="stats-widget completed">
                        <TbCircleCheck />
                        <span className="poppins-medium">Completed</span>
                        <strong className="poppins-bold">{workspaceStats.projects.states[3]}</strong>
                      </div>
                      <div className="stats-widget archived">
                        <TbArchive />
                        <span className="poppins-medium">Archived</span>
                        <strong className="poppins-bold">{workspaceStats.projects.archived}</strong>
                      </div>
                    </div>
                  </article>

                  <article className="stats-group tasks-stats">
                    <header className="stats-group-header">
                      <div className="stats-group-icon">
                        <TbChecklist />
                      </div>
                      <div>
                        <p className="poppins-medium">Tasks</p>
                        <strong className="poppins-bold">
                          {workspaceStats.tasks.total}
                        </strong>
                      </div>
                    </header>
                    <div className="stats-widgets">
                      <div className="stats-widget">
                        <TbProgress />
                        <span className="poppins-medium">Active</span>
                        <strong className="poppins-bold">{workspaceStats.tasks.active}</strong>
                      </div>
                      <div className="stats-widget">
                        <TbPlayerStop />
                        <span className="poppins-medium">To do</span>
                        <strong className="poppins-bold">{workspaceStats.tasks.states[1]}</strong>
                      </div>
                      <div className="stats-widget">
                        <TbProgress />
                        <span className="poppins-medium">Doing</span>
                        <strong className="poppins-bold">{workspaceStats.tasks.states[2]}</strong>
                      </div>
                      <div className="stats-widget completed">
                        <TbCircleCheck />
                        <span className="poppins-medium">Done</span>
                        <strong className="poppins-bold">{workspaceStats.tasks.states[3]}</strong>
                      </div>
                      <div className="stats-widget archived">
                        <TbArchive />
                        <span className="poppins-medium">Archived</span>
                        <strong className="poppins-bold">{workspaceStats.tasks.archived}</strong>
                      </div>
                    </div>
                  </article>
                </div>
              </section>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
