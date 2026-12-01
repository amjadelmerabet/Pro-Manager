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
  setNewWorkspacePopupDisplay
) {
  const newWorkspace = await createWorkspaceAPI(workspace, token);
  if (newWorkspace.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setNewWorkspaceCreated(newWorkspaceCreated + 1);
    setNewWorkspacePopupDisplay({
      ...newWorkspacePopupDisplay,
      active: false
    })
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
  setNewWorkspacePopupDisplay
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
          setNewWorkspacePopupDisplay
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
      setNewWorkspacePopupDisplay
    );
  }
}
