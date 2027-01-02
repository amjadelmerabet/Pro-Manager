import getProjectByIdAPI from "../../../../../api/projects/getProjectByIdAPI";
import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    type: "load-project",
  });
}

async function fetchLinkedProjectAction(
  projectId,
  workspace,
  token,
  setProject,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setProjectFetched,
) {
  const response = await getProjectByIdAPI(projectId, workspace, token);
  if (response.error === "Invalid access token") {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setProject(response.result?.[0] || null);
    setProjectFetched?.(true);
  }
}

export default async function fetchLinkedProjectUtil(
  projectId,
  workspace,
  session,
  token,
  user,
  tokenValidated,
  setTokenValidated,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setProject,
  setProjectFetched,
) {
  try {
    if (projectId) {
      if (!tokenValidated) {
        const refreshToken = await cookieStore.get(user);
        if (refreshToken) {
          const validAccessToken = await checkAccessTokenAPI(
            token,
            session,
            refreshToken,
          );
          if (validAccessToken.message === "Valid access token") {
            fetchLinkedProjectAction(
              projectId,
              workspace,
              token,
              setProject,
              tries,
              setTries,
              newAccessToken,
              setNewAccessToken,
              setProjectFetched,
            );
          } else {
            tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
          }
        } else {
          console.log("No refresh token");
        }
      } else {
        setTimeout(() => {
          setTokenValidated(false);
        }, 500);
        fetchLinkedProjectAction(
          projectId,
          workspace,
          token,
          setProject,
          tries,
          setTries,
          newAccessToken,
          setNewAccessToken,
          setProjectFetched,
        );
      }
    }
  } catch (error) {
    console.log(error);
  }
}
