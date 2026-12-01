import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";
import getWorkspaceByIdAPI from "../../../../../api/workspaces/getWorkspaceByIdAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    action: "fetch-user-workspace",
  });
}

async function fetchUserWorkspaceAction(
  workspaceId,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setWorkspaceFetched,
  setWorkspace,
) {
  const workspace = await getWorkspaceByIdAPI(workspaceId, token);
  if (workspace.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setWorkspace(workspace.result[0]);
    setWorkspaceFetched(true);
  }
}

export default async function fetchUserWorkspaceUtil(
  worksapceId,
  user,
  session,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  tokenValidated,
  setTokenValidated,
  setWorkspaceFetched,
  setWorkspace,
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
        fetchUserWorkspaceAction(
          worksapceId,
          token,
          tries,
          setTries,
          newAccessToken,
          setNewAccessToken,
          setWorkspaceFetched,
          setWorkspace,
        );
      }
    } else {
      console.log("No refresh token");
    }
  } else {
    setTimeout(() => {
      setTokenValidated(false);
    }, 500);
    fetchUserWorkspaceAction(
      worksapceId,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      setWorkspaceFetched,
      setWorkspace,
    );
  }
}
