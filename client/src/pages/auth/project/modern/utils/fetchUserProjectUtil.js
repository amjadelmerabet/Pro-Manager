import getProjectByIdAPI from "../../../../../api/projects/getProjectByIdAPI";
import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";

export default async function fetchUserProjectUtil(
  tokenValidated,
  user,
  sessionId,
  token,
  projectId,
  workspace,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setProject,
  setTokenValidated,
  setProjectLoaded,
) {
  try {
    if (!tokenValidated) {
      const refreshToken = await cookieStore.get(user);
      if (!refreshToken) return;
      const validation = await checkAccessTokenAPI(
        token,
        sessionId,
        refreshToken,
      );
      if (validation.message !== "Valid access token") {
        setTries(tries + 1);
        setNewAccessToken({
          counter: newAccessToken.counter + 1,
          type: "load",
        });
        return;
      }
      setTokenValidated(true);
    }
    const response = await getProjectByIdAPI(projectId, workspace, token);
    if (response.error === "Invalid access token" && tries < 3) {
      setTokenValidated(false);
      setTries(tries + 1);
      setNewAccessToken({ counter: newAccessToken.counter + 1, type: "load" });
    } else if (!response.error) {
      setProject(response.result[0] || {});
      setProjectLoaded(true);
      setTimeout(() => {
        setProjectLoaded(false);
      }, 500);
      setTokenValidated(false);
    }
  } catch (error) {
    console.log(error);
  }
}
