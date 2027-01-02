import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { RiWindow2Fill } from "react-icons/ri";
import {
  FiActivity,
  FiCheckSquare,
  FiGrid,
  FiLayers,
  FiLogOut,
  FiSearch,
  FiSettings,
  FiStar,
  FiUsers,
} from "react-icons/fi";

import logoutUserUtil from "../../../profile/utils/logoutUserUtil";
import getAccessTokenUtil from "../../../utils/getAccessTokenUtil";
import fetchUserProjectsUtil from "../../../projects/modern/utils/fetchUserProjectsUtil";
import fetchUserTasksUtil from "../../../tasks/modern/utils/fetchUserTasksUtil";
import fetchUserWorkspaceUtil from "../../../workspace/classic/utils/fetchUserWorkspaceUtil";

import "./SideMenu.css";

export default function SideMenu({
  user,
  darkMode = false,
  setPreviewModernUI,
  recentWork,
  useLocalRecentWork,
  setAuthentication,
  setCheckingNewUserDone,
  workspace,
}) {
  const [tries, setTries] = useState(0);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    type: "",
  });
  const [logoutUser, setLogoutUser] = useState(0);
  const [successfulLogout, setSuccessfulLogout] = useState(false);
  const [userProjects, setUserProjects] = useState([]);
  const [userProjectsFetched, setUserProjectsFetched] = useState(false);
  const [userTasks, setUserTasks] = useState([]);
  const [userTasksFetched, setUserTasksFetched] = useState(false);
  const [localRecentWork, setLocalRecentWork] = useState([]);
  const [workspaceInfo, setWorkspaceInfo] = useState(null);
  const [workspaceFetched, setWorkspaceFetched] = useState(false);

  let navigate = useNavigate();

  const { userId, sessionId, token, sessionNumber } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

  const location = useLocation();
  const workspacePath = `/auth/${user}/modern/workspace/${workspace}`;

  const navigationSections = [
    {
      title: "Organization",
      items: [
        {
          label: "Workspaces",
          to: `${workspacePath}/workspaces`,
          icon: FiLayers,
        },
        {
          label: "Settings",
          to: `${workspacePath}/settings`,
          icon: FiSettings,
        },
      ],
    },
    {
      title: "Workspace",
      items: [
        { label: "Team", icon: FiUsers },
        {
          label: "Dashboard",
          to: `${workspacePath}/dashboard`,
          icon: FiGrid,
        },
        { label: "Projects", to: `${workspacePath}/projects`, icon: FiLayers },
        { label: "Tasks", to: `${workspacePath}/tasks`, icon: FiCheckSquare },
        {
          label: "Insights",
          to: `${workspacePath}/insights`,
          icon: FiActivity,
        },
      ],
    },
    {
      title: "Favorites",
      items: [
        { label: "My projects", icon: FiStar },
        { label: "My tasks", icon: FiCheckSquare },
        { label: "Open tasks", icon: FiActivity },
      ],
    },
  ];

  const switchUI = () => {
    setPreviewModernUI(false);
    let navigateUrl = location.pathname.replace("modern", "classic");
    navigate(navigateUrl);
    // navigate(`/auth/${user}/classic/dashboard`);
    sessionStorage.setItem("modern-ui", false);
  };

  const logout = () => {
    setLogoutUser(logoutUser + 1);
  };

  useEffect(() => {
    const deleteSessionCookie = async () => {
      await cookieStore.delete("session-" + userId + "_" + sessionNumber);
    };
    if (successfulLogout) {
      deleteSessionCookie();
      sessionStorage.setItem("userLoggedOut", true);
      sessionStorage.removeItem("authUser");
      setAuthentication(false);
      setCheckingNewUserDone(false);
      navigate("/signin");
    }
  }, [successfulLogout]);

  useEffect(() => {
    if (logoutUser > 0) {
      logoutUserUtil(
        sessionId,
        user,
        token,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setSuccessfulLogout,
      );
    }
  }, [logoutUser]);

  useEffect(() => {
    setWorkspaceFetched(false);
    setWorkspaceInfo(null);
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
      setWorkspaceInfo,
    );
  }, [workspace]);

  useEffect(() => {
    if (useLocalRecentWork) {
      fetchUserProjectsUtil(
        workspace,
        user,
        userId,
        token,
        sessionId,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setUserProjects,
        userProjectsFetched,
        setUserProjectsFetched,
      );
    }
  }, [workspace]);

  useEffect(() => {
    if (userProjectsFetched) {
      fetchUserTasksUtil(
        workspace,
        user,
        userId,
        token,
        sessionId,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setUserTasks,
        userTasksFetched,
        setUserTasksFetched,
      );
    }
  }, [userProjectsFetched]);

  useEffect(() => {
    if (userTasksFetched) {
      setLocalRecentWork(
        [...userProjects, ...userTasks]
          .sort(
            (a, b) =>
              new Date(b.updated_on).getTime() -
              new Date(a.updated_on).getTime(),
          )
          .slice(0, 5),
      );
    }
  }, [userTasksFetched]);

  useEffect(() => {
    if (newAccessToken.counter > 0) {
      getAccessTokenUtil(
        user,
        userId,
        sessionId,
        setTokenValidated,
        setTries,
        newAccessToken,
        logoutUser,
        setLogoutUser,
      );
    }
  }, [newAccessToken]);

  return (
    <aside className={`side-menu poppins-regular${darkMode ? " dark" : ""}`}>
      <div className="side-menu-brand">
        <div className="brand-mark">
          <FiGrid />
        </div>
        <div className="app-title poppins-bold">Pro Manager</div>
      </div>
      <label className="search-control">
        <FiSearch aria-hidden="true" />
        <input
          type="text"
          className="search-box poppins-regular"
          placeholder="Search anything"
          aria-label="Search"
        />
        <kbd>⌘ K</kbd>
      </label>
      <div className="workspace-card">
        <div className="workspace-avatar">
          {(workspaceInfo?.name || "W").charAt(0).toUpperCase()}
        </div>
        <div className="workspace-copy">
          <strong>
            {workspaceInfo?.name ||
              (workspaceFetched ? "Unnamed workspace" : "Loading workspace…")}
          </strong>
        </div>
      </div>
      <nav className="sections" aria-label="Main navigation">
        {navigationSections.map((section) => (
          <div className="section" key={section.title}>
            <div className="section-title poppins-medium">{section.title}</div>
            <ul className="section-menu">
              {section.items.map(({ label, to, icon: Icon }) => {
                const active = to && location.pathname === to;
                const content = (
                  <>
                    <Icon aria-hidden="true" />
                    <span className="menu-item-label">{label}</span>
                    {!to && (
                      <span className="coming-soon-label">Coming soon</span>
                    )}
                  </>
                );
                return (
                  <li
                    className={`section-menu-item${active ? " active" : ""}`}
                    key={label}
                  >
                    {to ? (
                      <Link to={to} aria-current={active ? "page" : undefined}>
                        {content}
                      </Link>
                    ) : (
                      <button type="button" className="menu-action">
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div className="section recent-work">
          <div className="section-title poppins-medium">Recents</div>
          <ul className="section-menu">
            {useLocalRecentWork ? (
              localRecentWork.length > 0 ? (
                localRecentWork.map((item, index) => {
                  let recentPage = item.name.slice(0, 23) + " ...";
                  return (
                    <li className="section-menu-item" key={index}>
                      <Link
                        to={
                          item.owner
                            ? `/auth/${user}/modern/workspace/${workspace}/project/${item.project_id}`
                            : `/auth/${user}/modern/workspace/${workspace}/task/${item.task_id}`
                        }
                      >
                        <FiActivity aria-hidden="true" />{recentPage}
                      </Link>
                    </li>
                  );
                })
              ) : !userTasksFetched ? (
                "Loading ..."
              ) : (
                <div className="no-recent-work poppins-regular">
                  No recent work
                </div>
              )
            ) : recentWork.length > 0 ? (
              recentWork.map((item, index) => {
                let recentPage = item.slice(0, 23) + " ...";
                return (
                  <li className="section-menu-item" key={index}>
                    <span className="recent-label">
                      <FiActivity aria-hidden="true" />
                      <span>{recentPage}</span>
                    </span>
                  </li>
                );
              })
            ) : (
              "Loading ..."
            )}
          </ul>
        </div>
      </nav>
      <div className="side-menu-footer">
        <button
          className="switch-to-classic-ui poppins-medium"
          onClick={() => switchUI()}
        >
          <RiWindow2Fill />
          Go back to Classic
        </button>
        <button className="logout poppins-medium" onClick={() => logout()}>
          <FiLogOut />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
