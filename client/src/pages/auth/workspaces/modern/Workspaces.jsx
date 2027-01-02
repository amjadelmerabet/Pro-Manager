import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { FiPlus } from "react-icons/fi";
import { TbCube, TbCube3dSphere } from "react-icons/tb";
import SideMenu from "../../dashboard/modern/components/SideMenu";
import fetchUserWorkspacesUtil from "../classic/utils/fetchUserWorkspacesUtil";
import createWorkspaceUtil from "../classic/utils/createWorkspaceUtil";
import activateWorkspaceUtil from "../classic/utils/activateWorkspaceUtil";
import getNewAccessTokenUtil from "../classic/utils/getNewAccessTokenUtil";
import updatedMessageUtil from "../../../../utils/updatedMessageUtil";
import useModernTheme from "../../utils/useModernTheme";
import "./Workspaces.css";

export default function WorkspacesPage({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const isDark = useModernTheme(userId);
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
  const [activateNewWorkspace, setActivateNewWorkspace] = useState(false);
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
        (value) => {
          setShowCreateForm(value.active);
          if (!value.active) {
            setNewWorkspace({ name: "", description: "" });
          }
        },
        activateNewWorkspace,
        setActivateNewWorkspace,
        setActiveWorkspace,
        activateWorkspace,
        setActivateWorkspace,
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

  const closeCreateModal = () => {
    setShowCreateForm(false);
    setActivateNewWorkspace(false);
    setNewWorkspace({ name: "", description: "" });
  };

  const createAndActivateWorkspace = () => {
    setActivateNewWorkspace(true);
    setCreateWorkspace((value) => value + 1);
  };

  return (
    <div className={`workspaces-page-modern${isDark ? " dark" : ""}`}>
      <div className="page-container">
        <SideMenu
          user={user}
          darkMode={isDark}
          setPreviewModernUI={setPreviewModernUI}
          useLocalRecentWork={true}
          setAuthentication={setAuthentication}
          setCheckingNewUserDone={setCheckingNewUserDone}
          workspace={workspaceId}
        />
        <main>
          <div className="workspaces-shell">
            <header className="workspaces-heading">
              <div>
                <p className="eyebrow poppins-medium">Organization</p>
                <h1 className="poppins-semibold">Workspaces</h1>
                <p className="heading-note poppins-regular">
                  Manage the spaces where your projects and tasks live.
                </p>
              </div>
              <button
                className="primary-button poppins-medium"
                onClick={() => setShowCreateForm(true)}
              >
                <FiPlus aria-hidden="true" />
                Create workspace
              </button>
            </header>

            {showCreateForm && (
              <div
                className="workspace-modal-backdrop"
                onMouseDown={(event) =>
                  event.target === event.currentTarget && closeCreateModal()
                }
              >
                <section
                  className="workspace-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="new-workspace-title"
                >
                  <button
                    className="modal-close poppins-semibold"
                    onClick={closeCreateModal}
                    aria-label="Close new workspace form"
                  >
                    ×
                  </button>
                  <div className="modal-heading">
                    <p className="modal-eyebrow poppins-medium">
                      Workspace setup
                    </p>
                    <h2
                      id="new-workspace-title"
                      className="poppins-semibold"
                    >
                      New workspace
                    </h2>
                  </div>
                  <div className="modal-fields">
                    <label className="poppins-medium">
                      Name
                      <input
                        autoFocus
                        className="poppins-regular"
                        placeholder="e.g. Product Launch"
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
                        className="poppins-regular"
                        placeholder="What will your team track in this workspace?"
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
                  </div>
                  <div className="modal-actions">
                    <button
                      className="secondary-button poppins-medium"
                      onClick={closeCreateModal}
                    >
                      Cancel
                    </button>
                    <button
                      className="activate-button poppins-medium"
                      disabled={!newWorkspace.name.trim()}
                      onClick={createAndActivateWorkspace}
                    >
                      <TbCube3dSphere aria-hidden="true" />
                      Create &amp; activate
                    </button>
                    <button
                      className="primary-button poppins-medium"
                      disabled={!newWorkspace.name.trim()}
                      onClick={() => {
                        setActivateNewWorkspace(false);
                        setCreateWorkspace((value) => value + 1);
                      }}
                    >
                      Create workspace
                    </button>
                  </div>
                </section>
              </div>
            )}

            {!workspacesFetched ? (
              <div className="workspace-loading-wrapper">
                <div className="workspace-loading poppins-regular">
                  <span className="loading-spinner" aria-hidden="true" />
                  <span>Loading your workspaces…</span>
                </div>
              </div>
            ) : workspaces.length === 0 ? (
              <section className="workspace-empty">
                <span className="workspace-empty-icon" aria-hidden="true">
                  <TbCube />
                </span>
                <h2 className="poppins-semibold">No workspaces yet</h2>
                <p className="poppins-regular">
                  Create a workspace to organize your projects and tasks.
                </p>
                <button
                  className="primary-button poppins-medium"
                  onClick={() => setShowCreateForm(true)}
                >
                  <FiPlus aria-hidden="true" />
                  Create workspace
                </button>
              </section>
            ) : (
              <div className="workspace-grid">
                {workspaces.map((workspace) => (
                  <article
                    className={`workspace-item-card${workspace.active ? " is-active" : ""}`}
                    key={workspace.workspace_id}
                  >
                    <div className="workspace-card-top">
                      <span className="workspace-icon" aria-hidden="true">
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
                    <h2 className="poppins-semibold" title={workspace.name}>
                      {workspace.name}
                    </h2>
                    <p
                      className={`workspace-description poppins-regular${!workspace.description ? " empty" : ""}`}
                    >
                      {workspace.description || "No description added."}
                    </p>
                    <div className="workspace-card-meta poppins-regular">
                      <span>
                        Owner
                        <strong>
                          {workspace.owner === userId ? "You" : "—"}
                        </strong>
                      </span>
                      <span>
                        Updated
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
                          <TbCube3dSphere aria-hidden="true" />
                          Set active
                        </button>
                      )}
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
