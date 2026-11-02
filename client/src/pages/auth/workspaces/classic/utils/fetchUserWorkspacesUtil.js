import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";
import getWorkspacesByOwner from "../../../../../api/workspaces/getWorkspacesByOwnerAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    action: "fetch-user-workspaces",
  });
}

async function fetchUserWorkspacesAction(
  userId,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setWorkspacesFetched,
  setWorkspaces,
) {
  const workspaces = await getWorkspacesByOwner(userId, token);
  if (workspaces.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setWorkspaces(workspaces.result);
    setWorkspacesFetched(true);
  }
}

export default async function fetchUserWorkspacesUtil(
  user,
  userId,
  token,
  session,
  tries,
  setTries,
  tokenValidated,
  setTokenValidated,
  newAccessToken,
  setNewAccessToken,
  setWorkspacesFetched,
  setWorkspaces,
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
        fetchUserWorkspacesAction(
          userId,
          token,
          tries,
          setTries,
          newAccessToken,
          setNewAccessToken,
          setWorkspacesFetched,
          setWorkspaces,
        );
      }
    } else {
      console.log("No refresh token");
    }
  } else {
    setTimeout(() => {
      setTokenValidated(false);
    }, 500);
    fetchUserWorkspacesAction(
      userId,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      setWorkspacesFetched,
      setWorkspaces,
    );
  }
}
