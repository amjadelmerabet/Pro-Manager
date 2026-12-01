import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";
import activateWorkspaceByIdAPI from "../../../../../api/workspaces/activateWorkspaceByIdAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    action: "activate-user-workspace",
  });
}

async function activateWorkspaceAction(
  id,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  workspaceActivated,
  setWorkspaceActivated,
) {
  const activateWorkspace = await activateWorkspaceByIdAPI(id, token);
  if (activateWorkspace.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setWorkspaceActivated(workspaceActivated + 1);
  }
}

export default async function activateWorkspaceUtil(
  id,
  user,
  token,
  session,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  tokenValidated,
  setTokenValidated,
  workspaceActivated,
  setWorkspaceActivated,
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
        tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
      } else {
        activateWorkspaceAction(
          id,
          token,
          tries,
          setTries,
          newAccessToken,
          setNewAccessToken,
          workspaceActivated,
          setWorkspaceActivated,
        );
      }
    } else {
      console.log("No refresh token");
    }
  } else {
    setTimeout(() => {
      setTokenValidated(false);
    }, 500);
    activateWorkspaceAction(
      id,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      workspaceActivated,
      setWorkspaceActivated,
    );
  }
}
