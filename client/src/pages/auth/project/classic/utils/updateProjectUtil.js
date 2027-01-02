import updateProjectByIdAPI from "../../../../../api/projects/updateProjectByIdAPI";
import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    type: "update",
  });
}

async function updateProjectAction(
  projectId,
  workspace,
  token,
  projectUpdates,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setUpdatedSuccessfully,
) {
  const updatedProject = await updateProjectByIdAPI(
    projectId,
    workspace,
    token,
    projectUpdates,
  );
  if (updatedProject.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setUpdatedSuccessfully(true);
  }
}

export default async function updateProjectUtil(
  tokenValidated,
  user,
  session,
  token,
  projectId,
  workspace,
  projectUpdates,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setUpdatedSuccessfully,
  setTokenValidated,
) {
  try {
    if (!tokenValidated) {
      const refreshToken = await cookieStore.get(user);
      if (refreshToken) {
        const validAccessToken = await checkAccessTokenAPI(
          token,
          session,
          refreshToken,
        );
        if (validAccessToken.message === "Valid access token") {
          updateProjectAction(
            projectId,
            workspace,
            token,
            projectUpdates,
            tries,
            setTries,
            newAccessToken,
            setNewAccessToken,
            setUpdatedSuccessfully,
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
      updateProjectAction(
        projectId,
        workspace,
        token,
        projectUpdates,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setUpdatedSuccessfully,
      );
    }
  } catch (error) {
    console.log(error);
  }
}
