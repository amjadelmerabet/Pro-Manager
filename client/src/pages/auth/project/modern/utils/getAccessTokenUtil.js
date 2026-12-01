import getNewAccessTokenAPI from "../../../../../api/tokens/getNewAccessTokenAPI";

function nextAction(
  newAccessToken,
  setLoadProject,
  setProjectUpdated,
  setProjectDeleted,
  setFetchUserActivities,
  setFetchProjectWorkspace
) {
  if (newAccessToken.type === "load") {
    setLoadProject((current) => current + 1);
  } else if (newAccessToken.type === "update") {
    setProjectUpdated((current) => ({
      ...current,
      counter: current.counter + 1,
      update: true,
    }));
  } else if (newAccessToken.type === "delete") {
    setProjectDeleted(true);
  } else if (newAccessToken.type === "fetch-project-activities") {
    setFetchUserActivities(true);
    setTimeout(() => {
      setFetchUserActivities(false);
    }, 250);
  } else if (newAccessToken.type === "fetch-project-workspace") {
    setFetchProjectWorkspace(true);
    setTimeout(() => {
      setFetchProjectWorkspace(false);
    }, 250);
  }
}

export default async function getAccessTokenUtil(
  user,
  userId,
  sessionId,
  setTokenValidated,
  setTries,
  newAccessToken,
  setLoadProject,
  setProjectUpdated,
  setProjectDeleted,
  setFetchUserActivities,
  setFetchProjectWorkspace
) {
  try {
    const refreshToken = await cookieStore.get(user);
    if (!refreshToken) return;
    const response = await getNewAccessTokenAPI(
      userId,
      sessionId,
      refreshToken,
    );
    if (response.error) return;
    const authUser = JSON.parse(sessionStorage.getItem("authUser"));
    authUser.token = response.token;
    sessionStorage.setItem("authUser", JSON.stringify(authUser));
    setTokenValidated(true);
    setTries(0);
    nextAction(
      newAccessToken,
      setLoadProject,
      setProjectUpdated,
      setProjectDeleted,
      setFetchUserActivities,
      setFetchProjectWorkspace
    );
  } catch (error) {
    console.log(error);
  }
}
