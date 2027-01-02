import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";
import getTasksByAssignedToAPI from "../../../../../api/tasks/getTasksByAssignedToAPI";

function tryAgain(tries, setTries, newAccessToken, setNewAccessToken) {
  setTries(tries + 1);
  setNewAccessToken({
    counter: newAccessToken.counter + 1,
    action: "fetch_user_tasks",
  });
}

async function fetchUserTasksAction(
  workspace,
  userId,
  token,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setUserTasks,
  userTasksFetched,
  setUserTasksFetched,
) {
  const fetch = await getTasksByAssignedToAPI(userId, workspace, token);
  if (fetch.error === "Invalid access token" && tries < 3) {
    tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
  } else {
    setUserTasks(fetch.result);
    setUserTasksFetched(userTasksFetched + 1);
  }
}

export default async function fetchUserTasksUtil(
  workspace,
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
  setUserTasks,
  userTasksFetched,
  setUserTasksFetched,
) {
  if (!tokenValidated) {
    const refreshToken = await cookieStore.get(user);
    if (refreshToken) {
      const checkAccessToken = await checkAccessTokenAPI(
        token,
        session,
        refreshToken,
      );
      if (checkAccessToken.error === "Invalid access token" && tries < 3) {
        tryAgain(tries, setTries, newAccessToken, setNewAccessToken);
      } else {
        fetchUserTasksAction(
          workspace,
          userId,
          token,
          tries,
          setTries,
          newAccessToken,
          setNewAccessToken,
          setUserTasks,
          userTasksFetched,
          setUserTasksFetched,
        );
      }
    } else {
      console.log("No refresh token");
    }
  } else {
    setTimeout(() => {
      setTokenValidated(false);
    }, 500);
    fetchUserTasksAction(
      workspace,
      userId,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      setUserTasks,
      userTasksFetched,
      setUserTasksFetched,
    );
  }
}