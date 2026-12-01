import getNewAccessTokenAPI from "../../../../../api/tokens/getNewAccessTokenAPI";

function updateToken(accessTokenObject) {
  const authUser = JSON.parse(sessionStorage.getItem("authUser"));
  authUser.token = accessTokenObject.token;
  sessionStorage.removeItem("authUser");
  sessionStorage.setItem("authUser", JSON.stringify(authUser));
}

function nextAction(
  newAccessToken,
  fetchWorkspaces,
  setFetchWorkspaces,
  createWorkspace,
  setCreateWorkspace,
  activateWorkspace,
  setActivateWorkspace,
) {
  if (newAccessToken.action === "fetch-user-workspaces") {
    setFetchWorkspaces(fetchWorkspaces + 1);
  } else if (newAccessToken.action === "create-new-workspace") {
    setCreateWorkspace(createWorkspace + 1);
  } else if (newAccessToken.action === "activate-user-workspace") {
    setActivateWorkspace(activateWorkspace + 1);
  }
}

export default async function getNewAccessTokenUtil(
  user,
  userId,
  session,
  setTokenValidated,
  setTries,
  newAccessToken,
  fetchWorkspaces,
  setFecthWorkspaces,
  createWorkspace,
  setCreateWorkspace,
  activateWorkspace,
  setActivateWorkspace
) {
  try {
    const refreshToken = await cookieStore.get(user);
    if (refreshToken) {
      const newAccessObject = await getNewAccessTokenAPI(
        userId,
        session,
        refreshToken,
      );
      if (!newAccessObject.error) {
        updateToken(newAccessObject);
        setTokenValidated(true);
        setTries(0);
        nextAction(
          newAccessToken,
          fetchWorkspaces,
          setFecthWorkspaces,
          createWorkspace,
          setCreateWorkspace,
          activateWorkspace,
          setActivateWorkspace
        );
      }
    } else {
      console.log("No refresh token");
    }
  } catch (error) {
    console.log(error);
  }
}
