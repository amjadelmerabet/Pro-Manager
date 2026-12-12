import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";
import createWorkspaceAPI from "../../../../../api/workspaces/createWorkspaceAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    action: "create-new-workspace",
  });
}

async function createWorkspaceAction(
  workspace,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  newWorkspaceCreated,
  setNewWorkspaceCreated,
  newWorkspacePopupDisplay,
  setNewWorkspacePopupDisplay,
  activateNewWorkspace,
  setActivateNewWorkspace,
  setActiveWorkspace,
  activateWorkspace,
  setActivateWorkspace,
) {
  const newWorkspace = await createWorkspaceAPI(workspace, token);
  if (newWorkspace.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setNewWorkspacePopupDisplay({
      ...newWorkspacePopupDisplay,
      active: false,
    });
    console.log(newWorkspace.workspace_id);
    if (!activateNewWorkspace) {
      setNewWorkspaceCreated(newWorkspaceCreated + 1);
    } else {
      setActiveWorkspace(newWorkspace.workspace_id);
      setActivateWorkspace(activateWorkspace + 1);
      setTimeout(() => {
        setActivateNewWorkspace(false);
      }, 2500);
    }
  }
}

export default async function createWorkspaceUtil(
  user,
  token,
  session,
  workspace,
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
  setActivateWorkspace,
) {
  if (!tokenValidated) {
    const refreshToken = await cookieStore.get(user);
    if (refreshToken) {
      const validAccessToken = await checkAccessTokenAPI(
        token,
        session,
        refreshToken,
      );
      if (validAccessToken.error === "Invalid access token" && tries < 3) {
        tryAgain();
      } else {
        createWorkspaceAction(
          workspace,
          token,
          tries,
          setTries,
          newAccessToken,
          setNewAccessToken,
          newWorkspaceCreated,
          setNewWorkspaceCreated,
          newWorkspacePopupDisplay,
          setNewWorkspacePopupDisplay,
          activateNewWorkspace,
          setActivateNewWorkspace,
          setActiveWorkspace,
          activateWorkspace,
          setActivateWorkspace,
        );
      }
    } else {
      console.log("No refresh token");
    }
  } else {
    setTimeout(() => {
      setTokenValidated(false);
    }, 500);
    createWorkspaceAction(
      workspace,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      newWorkspaceCreated,
      setNewWorkspaceCreated,
      newWorkspacePopupDisplay,
      setNewWorkspacePopupDisplay,
      activateNewWorkspace,
      setActivateNewWorkspace,
      setActiveWorkspace,
      activateWorkspace,
      setActivateWorkspace,
    );
  }
}
