import { useEffect, useState } from "react";
import AuthHeader from "../../components/AuthHeader";
import SectionHeader from "../../components/SectionHeader";
import fetchUserWorkspacesUtil from "./utils/fetchUserWorkspacesUtil";
import { IconContext } from "react-icons/lib";
import { TbCube, TbCube3dSphere } from "react-icons/tb";

import "./Workspaces.css";
import getNewAccessTokenUtil from "./utils/getNewAccessTokenUtil";
import updatedMessageUtil from "../../../../utils/updatedMessageUtil";
import { useNavigate } from "react-router";
import { IoClose } from "react-icons/io5";
import createWorkspaceUtil from "./utils/createWorkspaceUtil";
import activateWorkspaceUtil from "./utils/activateWorkspaceUtil";

export default function WorkspacesPage({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const [tokenValidated, setTokenValidated] = useState(false);
  const [tries, setTries] = useState(0);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    action: "",
  });
  const [selectedView, setSelectedView] = useState("grid");
  const [newWorkspacePopupDisplay, setNewWorkspacePopupDisplay] = useState({
    active: false,
    type: "workspace",
  });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({});
  const [applyFilters, setApplyFilters] = useState(false);
  const [sort, setSort] = useState({});
  const [applySort, setApplySort] = useState(false);
  const [workspaces, setWorkspaces] = useState([]);
  const [workspacePage, setWorkspacePage] = useState(0);
  const [fetchWorkspaces, setFetchWorkspaces] = useState(0);
  const [workspacesFetched, setWorkspacesFetched] = useState(false);
  const [newWorkspace, setNewWorkspace] = useState({});
  const [openWorkspaceClass, setOpenWorkspaceClass] = useState("");
  const [newWorkspaceClass, setNewWorkspaceClass] = useState("");
  const [createWorkspace, setCreateWorkspace] = useState(0);
  const [newWorkspaceCreated, setNewWorkspaceCreated] = useState(0);
  const [activeWorkspace, setActiveWorkspace] = useState("");
  const [activateWorkspace, setActivateWorkspace] = useState(0);
  const [workspaceActivated, setWorkspaceActivated] = useState(0);
  const [theme, setTheme] = useState("");
  const [activateNewWorkspace, setActivateNewWorkspace] = useState(false);

  const { token, sessionId, workspaceId } = JSON.parse(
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
    if (newWorkspacePopupDisplay.active) {
      setTimeout(() => {
        setNewWorkspaceClass(" open");
      });
    } else {
      setNewWorkspace({});
    }
  }, [newWorkspacePopupDisplay]);

  useEffect(() => {
    if (workspaceActivated > 0) {
      setFetchWorkspaces(fetchWorkspaces + 1);
      setTimeout(() => {
        navigate(
          `/auth/${user}/classic/workspace/${activeWorkspace}/workspaces`,
        );
      }, 50);
      const authUser = JSON.parse(sessionStorage.getItem("authUser"));
      authUser.workspaceId = activeWorkspace;
      sessionStorage.setItem("authUser", JSON.stringify(authUser));
    }
  }, [workspaceActivated]);

  useEffect(() => {
    fetchUserWorkspacesUtil(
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
      setWorkspacesFetched,
      setWorkspaces,
    );
  }, [fetchWorkspaces, newWorkspaceCreated]);

  useEffect(() => {
    setWorkspacePage(0);
  }, [workspaces]);

  useEffect(() => {
    if (createWorkspace > 0) {
      createWorkspaceUtil(
        user,
        token,
        sessionId,
        newWorkspace,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        newWorkspaceCreated,
        setNewWorkspaceCreated,
        newWorkspacePopupDisplay,
        setNewWorkspacePopupDisplay,
        activateNewWorkspace,
        setActivateNewWorkspace,
        setActiveWorkspace,
        activateWorkspace,
        setActivateWorkspace
      );
    }
  }, [createWorkspace]);

  useEffect(() => {
    if (activateWorkspace > 0) {
      activateWorkspaceUtil(
        activeWorkspace,
        user,
        token,
        sessionId,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        workspaceActivated,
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
        fetchWorkspaces,
        setFetchWorkspaces,
        createWorkspace,
        setCreateWorkspace,
        activateWorkspace,
        setActivateWorkspace,
      );
    }
  }, [newAccessToken]);

  const hoverOverWorkspace = (id) => {
    setTimeout(() => {
      setOpenWorkspaceClass(id);
    }, 50);
  };

  const hoverOverWorkspaceEnd = () => {
    setTimeout(() => {
      setOpenWorkspaceClass("");
    });
  };

  const openWorkspace = (id) => {
    navigate(`/auth/${user}/classic/workspace/${workspaceId}/workspace/${id}`);
  };

  const closeNewWorkspaceForm = () => {
    setNewWorkspacePopupDisplay(false);
  };

  const createWorkspaceFn = () => {
    setNewWorkspace({
      ...newWorkspace,
      owner: userId,
      updated_by: userId,
      created_by: userId,
    });
    setCreateWorkspace(createWorkspace + 1);
  };

  const activateWorkspaceFn = (id) => {
    setActiveWorkspace(id);
    setActivateWorkspace(activateWorkspace + 1);
  };

  const activateNewWorkspaceFn = () => {
    setActivateNewWorkspace(true);
    setNewWorkspace({
      ...newWorkspace,
      owner: userId,
      updated_by: userId,
      created_by: userId,
    })
    setCreateWorkspace(createWorkspace + 1);
  };

  const workspacePageSize = 12;
  const workspacePageCount = Math.max(
    1,
    Math.ceil(workspaces.length / workspacePageSize),
  );
  const visibleWorkspaces = workspaces.slice(
    workspacePage * workspacePageSize,
    (workspacePage + 1) * workspacePageSize,
  );

  return (
    <div
      className={
        "workspaces-page" + (theme === "light" || !theme ? " light" : " dark")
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
          tokenValidated={tokenValidated}
          setTokenValidated={setTokenValidated}
          setPreviewModernUI={setPreviewModernUI}
          setCheckingNewUserDone={setCheckingNewUserDone}
          theme={theme}
        />
      </div>
      <div className="container">
        <SectionHeader
          title="Your workspaces"
          selectedView={selectedView}
          setSelectedView={setSelectedView}
          page="workspaces"
          popupDisplay={newWorkspacePopupDisplay}
          setPopupDisplay={setNewWorkspacePopupDisplay}
          search={search}
          setSearch={setSearch}
          filter={filter}
          setFilter={setFilter}
          applyFilters={applyFilters}
          setApplyFilters={setApplyFilters}
          sort={sort}
          setSort={setSort}
          applySort={applySort}
          setApplySort={setApplySort}
        />
        <div className={"workspaces poppins-regular " + selectedView}>
          {!workspacesFetched ? (
            <div>Loading your workspaces ...</div>
          ) : (
            visibleWorkspaces.map((workspace) => {
              const updated = updatedMessageUtil(
                new Date(workspace.updated_on),
              );
              return (
                <div
                  className="workspace"
                  key={workspace.workspace_id}
                  onMouseEnter={() =>
                    hoverOverWorkspace(workspace.workspace_id)
                  }
                  onMouseLeave={() => hoverOverWorkspaceEnd()}
                >
                  <div className="open-workspace">
                    <button
                      className={
                        "open poppins-semibold" +
                        (openWorkspaceClass === workspace.workspace_id
                          ? " visible"
                          : "")
                      }
                      onClick={() => openWorkspace(workspace.workspace_id)}
                    >
                      Open
                    </button>
                  </div>
                  <div className="workspace-actions">
                    {!workspace.active ? (
                      <button
                        onClick={() =>
                          activateWorkspaceFn(workspace.workspace_id)
                        }
                      >
                        <IconContext.Provider
                          value={{
                            style: {
                              color: "rgb(85, 200, 165)",
                              fontSize: "20px",
                            },
                          }}
                        >
                          <TbCube3dSphere />
                        </IconContext.Provider>
                      </button>
                    ) : (
                      ""
                    )}
                  </div>
                  <div className="workspace-header">
                    <div className="workspace-icon">
                      <IconContext.Provider
                        value={{
                          style: {
                            color:
                              theme === "light"
                                ? "var(--primary-color)"
                                : "var(--secondary-color-dark)",
                          },
                        }}
                      >
                        <TbCube />
                      </IconContext.Provider>
                    </div>
                    <div className="workspace-name poppins-bold">
                      {workspace.name}
                    </div>
                  </div>
                  <table className="workspace-body">
                    <tbody>
                      <tr>
                        <td className="property poppins-bold">Owner</td>
                        <td className="value">
                          {workspace.owner === userId ? "Me" : ""}
                        </td>
                      </tr>
                      <tr>
                        <td className="property poppins-bold">State</td>
                        <td
                          className={
                            "value" + (workspace.active ? " active" : "")
                          }
                        >
                          <div>
                            <span className="dot"></span>
                            {workspace.active ? "Active" : "Inactive"}
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="property poppins-bold">Created by</td>
                        <td className="value">
                          {workspace.created_by === userId ? "Me" : ""}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="updated">{updated}</div>
                </div>
              );
            })
          )}
          {workspacesFetched ? (
            <div className="workspaces-pagination poppins-regular">
              <span className="pagination-status">
                Page {workspacePage + 1} of {workspacePageCount}
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="pagination-button"
                  disabled={workspacePage === 0}
                  onClick={() => setWorkspacePage(workspacePage - 1)}
                  aria-label="Show previous workspaces"
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="pagination-button"
                  disabled={workspacePage >= workspacePageCount - 1}
                  onClick={() => setWorkspacePage(workspacePage + 1)}
                  aria-label="Show next workspaces"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </div>
        {newWorkspacePopupDisplay.active ? (
          <div className="new-workspace-popup poppins-regular">
            <div className={"new-workspace-form" + newWorkspaceClass}>
              <h3 className="title poppins-bold">New Workspace</h3>
              <button
                className="close-popup"
                onClick={() => closeNewWorkspaceForm()}
              >
                <IconContext.Provider
                  value={{ style: { color: "rgb(225, 0, 45)" } }}
                >
                  <IoClose />
                </IconContext.Provider>
              </button>
              <div>
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  className="name poppins-regular"
                  onChange={(e) =>
                    setNewWorkspace({ ...newWorkspace, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label htmlFor="description">Description</label>
                <textarea
                  name="description"
                  id="description"
                  className="description poppins-regular"
                  cols="64"
                  rows="8"
                  onChange={(e) =>
                    setNewWorkspace({
                      ...newWorkspace,
                      description: e.target.value,
                    })
                  }
                ></textarea>
              </div>
              <div className="actions">
                <button
                  className="create-workspace poppins-semibold"
                  onClick={() => createWorkspaceFn()}
                >
                  Create
                </button>
                <button
                  className="activate-new-workspace poppins-semibold"
                  onClick={() => activateNewWorkspaceFn()}
                >
                  Activate
                </button>
              </div>
            </div>
          </div>
        ) : (
          ""
        )}
      </div>
    </div>
  );
}
