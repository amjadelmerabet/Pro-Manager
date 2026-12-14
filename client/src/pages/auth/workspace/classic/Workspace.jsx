import { useEffect, useState } from "react";
import fetchUserWorkspaceUtil from "./utils/fetchUserWorkspaceUtil";
import getNewAccessTokenUtil from "./utils/getNewAccessTokenUtil";
import AuthHeader from "../../components/AuthHeader";
import { IconContext } from "react-icons";
import { TbCube, TbCube3dSphere } from "react-icons/tb";
import updatedMessageUtil from "../../../../utils/updatedMessageUtil";

import "./Workspace.css";
import updateWorkspaceUtil from "./utils/updateWorkspaceUtil";
import activateWorkspaceUtil from "./utils/activateWorkspaceUtil";
import { Link, useNavigate } from "react-router";
import { IoArrowBack } from "react-icons/io5";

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
                        : "var(--primary-color-dark)",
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
