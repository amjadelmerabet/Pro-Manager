import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { TbCube, TbCube3dSphere } from "react-icons/tb";
import SideMenu from "../../dashboard/modern/components/SideMenu";
import fetchUserWorkspacesUtil from "../classic/utils/fetchUserWorkspacesUtil";
import createWorkspaceUtil from "../classic/utils/createWorkspaceUtil";
import activateWorkspaceUtil from "../classic/utils/activateWorkspaceUtil";
import getNewAccessTokenUtil from "../classic/utils/getNewAccessTokenUtil";
import updatedMessageUtil from "../../../../utils/updatedMessageUtil";
import "./Workspaces.css";

export default function WorkspacesPage({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const navigate = useNavigate();
  const [tokenValidated, setTokenValidated] = useState(false);
  const [tries, setTries] = useState(0);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    action: "",
  });
  const [workspaces, setWorkspaces] = useState([]);
  const [workspacesFetched, setWorkspacesFetched] = useState(false);
  const [fetchWorkspaces, setFetchWorkspaces] = useState(0);
  const [newWorkspace, setNewWorkspace] = useState({
    name: "",
    description: "",
  });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createWorkspace, setCreateWorkspace] = useState(0);
  const [newWorkspaceCreated, setNewWorkspaceCreated] = useState(0);
  const [activeWorkspace, setActiveWorkspace] = useState("");
  const [activateWorkspace, setActivateWorkspace] = useState(0);
  const [workspaceActivated, setWorkspaceActivated] = useState(0);
  const { token, sessionId, workspaceId } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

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
    if (createWorkspace > 0)
      createWorkspaceUtil(
        user,
        token,
        sessionId,
        {
          ...newWorkspace,
          owner: userId,
          updated_by: userId,
          created_by: userId,
        },
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        tokenValidated,
        setTokenValidated,
        newWorkspaceCreated,
        setNewWorkspaceCreated,
        { active: showCreateForm },
        (value) => setShowCreateForm(value.active),
      );
  }, [createWorkspace]);

  useEffect(() => {
    if (activateWorkspace > 0)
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
        fetchWorkspaces,
        setFetchWorkspaces,
        createWorkspace,
        setCreateWorkspace,
        activateWorkspace,
        setActivateWorkspace,
      );
  }, [newAccessToken]);

  useEffect(() => {
    if (workspaceActivated > 0) {
      setFetchWorkspaces(fetchWorkspaces + 1);
      setTimeout(() => {
        navigate(
          `/auth/${user}/modern/workspace/${activeWorkspace}/workspaces`,
        );
      }, 50);
      const authUser = JSON.parse(sessionStorage.getItem("authUser"));
      authUser.workspaceId = activeWorkspace;
      sessionStorage.setItem("authUser", JSON.stringify(authUser));
    }
  }, [workspaceActivated]);

  const openWorkspace = (id) =>
    navigate(`/auth/${user}/modern/workspace/${workspaceId}/workspace/${id}`);
  return (
    <div className="workspaces-page-modern">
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
          <header className="workspaces-heading">
            <div>
              <p className="eyebrow poppins-medium">Your spaces</p>
              <h1 className="poppins-bold">My Workspaces</h1>
              <p className="poppins-regular">
                Manage the spaces where your projects and tasks live.
              </p>
            </div>
            <button
              className="primary-button poppins-medium"
              onClick={() => setShowCreateForm(true)}
            >
              Create workspace
            </button>
          </header>
          {showCreateForm && (
            <div
              className="workspace-modal-backdrop"
              onMouseDown={(event) =>
                event.target === event.currentTarget && setShowCreateForm(false)
              }
            >
              <section className="workspace-modal">
                <button
                  className="modal-close"
                  onClick={() => setShowCreateForm(false)}
                  aria-label="Close"
                >
                  ×
                </button>
                <h2 className="poppins-bold">New workspace</h2>
                <label className="poppins-medium">
                  Name
                  <input
                    autoFocus
                    value={newWorkspace.name}
                    onChange={(event) =>
                      setNewWorkspace({
                        ...newWorkspace,
                        name: event.target.value,
                      })
                    }
                  />
                </label>
                <label className="poppins-medium">
                  Description
                  <textarea
                    rows="4"
                    value={newWorkspace.description}
                    onChange={(event) =>
                      setNewWorkspace({
                        ...newWorkspace,
                        description: event.target.value,
                      })
                    }
                  />
                </label>
                <button
                  className="primary-button poppins-medium"
                  disabled={!newWorkspace.name.trim()}
                  onClick={() => setCreateWorkspace((value) => value + 1)}
                >
                  Create workspace
                </button>
              </section>
            </div>
          )}
          {!workspacesFetched ? (
            <p className="workspace-loading poppins-regular">
              Loading your workspaces…
            </p>
          ) : workspaces.length === 0 ? (
            <section className="workspace-empty">
              <TbCube />
              <h2 className="poppins-semibold">No workspaces yet</h2>
              <p className="poppins-regular">
                Create a workspace to get started.
              </p>
              <button
                className="primary-button poppins-medium"
                onClick={() => setShowCreateForm(true)}
              >
                Create workspace
              </button>
            </section>
          ) : (
            <div className="workspace-grid">
              {workspaces.map((workspace) => (
                <article
                  className="workspace-card"
                  key={workspace.workspace_id}
                >
                  <div className="workspace-card-top">
                    <span className="workspace-icon">
                      <TbCube />
                    </span>
                    <span
                      className={
                        "workspace-status poppins-medium" +
                        (workspace.active ? " active" : "")
                      }
                    >
                      {workspace.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <h2 className="poppins-semibold">{workspace.name}</h2>
                  <p className="workspace-description poppins-regular">
                    {workspace.description || "No description added."}
                  </p>
                  <div className="workspace-card-meta poppins-regular">
                    <span>
                      Owner{" "}
                      <strong>
                        {workspace.owner === userId ? "You" : "—"}
                      </strong>
                    </span>
                    <span>
                      Updated{" "}
                      <strong>
                        {updatedMessageUtil(new Date(workspace.updated_on))}
                      </strong>
                    </span>
                  </div>
                  <footer>
                    <button
                      className="secondary-button poppins-medium"
                      onClick={() => openWorkspace(workspace.workspace_id)}
                    >
                      View details
                    </button>
                    {!workspace.active && (
                      <button
                        className="activate-button poppins-medium"
                        onClick={() => {
                          setActiveWorkspace(workspace.workspace_id);
                          setActivateWorkspace((value) => value + 1);
                        }}
                      >
                        <TbCube3dSphere /> Set active
                      </button>
                    )}
                  </footer>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
