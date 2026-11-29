import deleteTaskByIdAPI from "../../../../../api/tasks/deleteTaskByIdAPI";
import checkAccessTokenAPI from "../../../../../api/tokens/checkAccessTokenAPI";

function tryAgain(
  tries,
  setTries,
  setTaskDeleted,
  newAccessToken,
  setNewAccessToken,
) {
  setTries(tries + 1);
  setTaskDeleted(false);
  setNewAccessToken({ counter: newAccessToken.counter + 1, type: "delete" });
}

async function deleteTaskAction(
  taskId,
  token,
  tries,
  setTries,
  setTaskDeleted,
  newAccessToken,
  setNewAccessToken,
  navigate,
  user,
  workspace,
) {
  const deletedTask = await deleteTaskByIdAPI(taskId, token);
  if (deletedTask.error === "Invalid access token" && tries < 3) {
    tryAgain(
      tries,
      setTries,
      setTaskDeleted,
      newAccessToken,
      setNewAccessToken,
    );
  } else if (!deletedTask.error) {
    navigate(`/auth/${user}/modern/workspace/${workspace}/tasks`);
  }
}

export default async function deleteTaskUtil(
  tokenValidated,
  user,
  session,
  token,
  taskId,
  tries,
  setTries,
  newAccessToken,
  setNewAccessToken,
  setTaskDeleted,
  setTokenValidated,
  navigate,
  workspace,
) {
  try {
    if (!tokenValidated) {
      const refreshToken = await cookieStore.get(user);
      if (!refreshToken) return;
      const validAccessToken = await checkAccessTokenAPI(
        token,
        session,
        refreshToken,
      );
      if (validAccessToken.message === "Valid access token") {
        deleteTaskAction(
          taskId,
          token,
          tries,
          setTries,
          setTaskDeleted,
          newAccessToken,
          setNewAccessToken,
          navigate,
          user,
          workspace,
        );
      } else {
        tryAgain(
          tries,
          setTries,
          setTaskDeleted,
          newAccessToken,
          setNewAccessToken,
        );
      }
    } else {
      setTimeout(() => setTokenValidated(false), 500);
      deleteTaskAction(
        taskId,
        token,
        tries,
        setTries,
        setTaskDeleted,
        newAccessToken,
        setNewAccessToken,
        navigate,
        user,
        workspace,
      );
    }
  } catch (error) {
    console.log(error);
  }
}
