import getNewAccessTokenAPI from "../../../../../api/tokens/getNewAccessTokenAPI";

function updateToken(accessTokenObject) {
  const authUser = JSON.parse(sessionStorage.getItem("authUser"));
  authUser.token = accessTokenObject.token;
  sessionStorage.removeItem("authUser");
  sessionStorage.setItem("authUser", JSON.stringify(authUser));
}

function nextAction(
  newAccessToken,
  fetchWorkspace,
  setFecthWorkspace,
  updateWorkspace,
  setUpdateWorkspace,
) {
  if (newAccessToken.action === "fetch-user-workspace") {
    setFecthWorkspace(fetchWorkspace + 1);
  } else if (newAccessToken.action === "update-user-workspace") {
    setUpdateWorkspace(updateWorkspace + 1);
  }
}

export default async function getNewAccessTokenUtil(
  user,
  userId,
  session,
  setTokenValidated,
  setTries,
  newAccessToken,
  fetchWorkspace,
  setFecthWorkspace,
  updateWorkspace,
  setUpdateWorkspace,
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
          fetchWorkspace,
          setFecthWorkspace,
          updateWorkspace,
          setUpdateWorkspace,
        );
      }
    } else {
      console.log("No refresh token");
    }
  } catch (error) {
    console.log(error);
  }
}
