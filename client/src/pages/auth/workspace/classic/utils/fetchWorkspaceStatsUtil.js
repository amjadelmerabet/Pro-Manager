import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";
import getWorkspaceStatsAPI from "../../../../../api/workspaces/getWorkspaceStatsAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    action: "get-workspace-stats",
  });
}

async function fetchWorkspaceStatsAction(
  workspace,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setRawWorkspaceStats,
  setWorkspaceStatsFetched
) {
  const workspaceStats = await getWorkspaceStatsAPI(workspace, token);
  if (workspaceStats.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setRawWorkspaceStats(workspaceStats.result);
    setWorkspaceStatsFetched(true);
  }
}

export default async function fetchWorkspaceStatsUtil(
  workspace,
  user,
  session,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  tokenValidated,
  setTokenValidated,
  setRawWorkspaceStats,
  setWorkspaceStatsFetched
) {
  if (!tokenValidated) {
    const refreshToken = await cookieStore.get(user);
    if (refreshToken) {
      const validAccessToken = await checkAccessTokenAPI(
        token,
        session,
        refreshToken,
      );
      if (validAccessToken.error === "Invalid access token") {
        tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
      } else {
        fetchWorkspaceStatsAction(
          workspace,
          token,
          tries,
          setTries,
          newAccessToken,
          setNewAccessToken,
          setRawWorkspaceStats,
          setWorkspaceStatsFetched
        );
      }
    } else {
      console.log("No refresh token");
    }
  } else {
    setTimeout(() => {
      setTokenValidated(false);
    }, 500);
    fetchWorkspaceStatsAction(
      workspace,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      setRawWorkspaceStats,
      setWorkspaceStatsFetched
    );
  }
}
