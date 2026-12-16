import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { IoArrowBack } from "react-icons/io5";
import { TbCube, TbCube3dSphere } from "react-icons/tb";
import SideMenu from "../../dashboard/modern/components/SideMenu";
import fetchUserWorkspaceUtil from "../classic/utils/fetchUserWorkspaceUtil";
import activateWorkspaceUtil from "../classic/utils/activateWorkspaceUtil";
import getNewAccessTokenUtil from "../classic/utils/getNewAccessTokenUtil";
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
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
