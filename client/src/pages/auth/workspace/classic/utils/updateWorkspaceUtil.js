import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";
import updateWorksapceAPI from "../../../../../api/workspaces/updateWorkspaceAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    action: "update-user-workspace",
  });
}

async function updateWorkspaceAction(
  workspaceId,
  updates,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  workspaceUpdated,
  setWorkspaceUpdated,
) {
  const updatedWorkspace = await updateWorksapceAPI(
    workspaceId,
    updates,
    token,
  );
  if (updatedWorkspace.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setWorkspaceUpdated(workspaceUpdated + 1);
  }
}

export default async function updateWorkspaceUtil(
  user,
  workspaceId,
  updates,
  token,
  session,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  tokenValidated,
  setTokenValidated,
  workspaceUpdated,
  setWorkspaceUpdated,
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
        updateWorkspaceAction(
          workspaceId,
          updates,
          token,
          tries,
          setTries,
          newAccessToken,
          setNewAccessToken,
          workspaceUpdated,
          setWorkspaceUpdated,
        );
      }
    } else {
      console.log("No refresh token");
    }
  } else {
    setTimeout(() => {
      setTokenValidated(false);
    }, 500);
    updateWorkspaceAction(
      workspaceId,
      updates,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      workspaceUpdated,
      setWorkspaceUpdated,
    );
  }
}
