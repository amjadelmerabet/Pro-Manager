import { useState, useEffect } from "react";
import "./GetStarted.css";
import createWorkspaceUtil from "./utils/createWorkspaceUtil";
import getNewAccessTokenUtil from "./utils/getNewAccessTokenUtil";
import { useNavigate } from "react-router";
import logoutUserUtil from "../profile/utils/logoutUserUtil";
import { IoLogOutOutline } from "react-icons/io5";
import { IconContext } from "react-icons/lib";

export default function GetStartedPage({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
  setCheckNewUser,
  setWorkspaceId,
}) {
  const [getStartedFormVisible, setGetStartedFormVisible] = useState(false);
  const [workspace, setWorkspace] = useState({ owner: userId });
  const [createWorkspace, setCreateWorkspace] = useState(false);
  const [workspaceCreated, setWorkspaceCreated] = useState(false);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    action: "",
  });
  const [tries, setTries] = useState(0);
  const [missingData, setMissingData] = useState(false);
  const [logoutUser, setLogoutUser] = useState(0);
  const [successfulLogout, setSuccessfulLogout] = useState(false);

  const { token, sessionId, sessionNumber } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

  let navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => {
      setGetStartedFormVisible(true);
    }, 250);
  }, []);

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
    if (createWorkspace) {
      createWorkspaceUtil(
        user,
        sessionId,
        token,
        workspace,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setCreateWorkspace,
        setWorkspaceCreated,
        setWorkspaceId,
      );
    }
  }, [createWorkspace]);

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
    if (newAccessToken.counter > 0) {
      getNewAccessTokenUtil(
        user,
        userId,
        sessionId,
        setTries,
        setTokenValidated,
        newAccessToken,
        setCreateWorkspace,
        logoutUser,
        setLogoutUser,
      );
    }
  }, [newAccessToken]);

  useEffect(() => {
    if (workspaceCreated) {
      setCheckingNewUserDone(false);
      // setTimeout(() => {
      // }, 2500);
      setCheckNewUser(true);
      // setTimeout(() => {
      //   console.log("Redirecting to dashbaord page");
      //   navigate(`/auth/${user}/classic/dashboard`);
      // }, 1000);
    }
  }, [workspaceCreated]);

  const updateWorkspaceName = (name) => {
    setWorkspace({ ...workspace, name: name });
    setMissingData(false);
  };

  const updateWorkspaceDescription = (description) => {
    setWorkspace({ ...workspace, description: description });
    setMissingData(false);
  };

  const createWorkspaceFn = () => {
    setWorkspace({ ...workspace, updated_by: userId, created_by: userId, active: true });
    if (workspace.name && workspace.description) {
      setCreateWorkspace(true);
    } else {
      setMissingData(true);
    }
  };

  const logout = () => {
    setLogoutUser(logoutUser + 1);
  };

  return (
    <div className={"get-started" + (getStartedFormVisible ? " visible" : "")}>
      <h1 className="poppins-bold">Get started</h1>
      <form className="get-started-form poppins-regular">
        <p className="poppins-medium">Setting up your Workspace</p>
        <div className="workspace-name-section">
          {missingData ? (
            <p className="missing-data-error-message">
              Please fill in all the required fields
            </p>
          ) : (
            ""
          )}
          <label htmlFor="workspace-name" className="poppins-medium">
            Select a name for your workspace
            <span className="required">
              {!workspace.name || workspace.name === "" ? " *" : ""}
            </span>
          </label>
          <input
            type="text"
            name="workspace-name"
            id="workspace-name"
            className="poppins-regular"
            required
            onChange={(e) => updateWorkspaceName(e.target.value)}
          />
        </div>
        <div className="workspace-description-section">
          <label htmlFor="workspace-description" className="poppins-medium">
            How would you describe your workspace?
            <span className="required">
              {!workspace.description || workspace.description === ""
                ? " *"
                : ""}
            </span>
          </label>
          <textarea
            name="workspace-description"
            id="workspace-description"
            cols="30"
            rows="8"
            className="poppins-regular"
            required
            onChange={(e) => updateWorkspaceDescription(e.target.value)}
          ></textarea>
        </div>
        <input
          type="button"
          value="Create"
          className={
            "create-workspace-button poppins-semibold" +
            (missingData &&
            (!workspace.name ||
              workspace.name === "" ||
              !workspace.description ||
              workspace.description === "")
              ? " error"
              : "")
          }
          onClick={() => createWorkspaceFn()}
        />
      </form>
      <button
        className="logout-button poppins-semibold"
        onClick={() => logout()}
      >
        <IconContext.Provider value={{ style: { fontSize: "20px" } }}>
          <IoLogOutOutline />
        </IconContext.Provider>
        Log out
      </button>
    </div>
  );
}
