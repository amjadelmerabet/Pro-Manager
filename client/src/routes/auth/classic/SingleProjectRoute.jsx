import { useLocation, useNavigate } from "react-router";
import Project from "../../../pages/auth/project/classic/Project";
import { useEffect, useState } from "react";
import WrongRoute from "../../public/WrongRoute";

import bcrypt from "bcryptjs";

export default function SingleProjectRoute({
  isAuthenticated,
  setAuthentication,
  setPreviewModernUI,
  newUser,
  checkingNewUserDone,
  setCheckingNewUserDone
}) {
  const [session, setSession] = useState("");

  let navigate = useNavigate();
  let userAuthenticated = JSON.parse(sessionStorage.getItem("authUser"));
  let userLoggedOut = JSON.parse(sessionStorage.getItem("userLoggedOut"));

  const location = useLocation();
  const pathname = location.pathname;
  const slicedPathname = pathname.replace("/auth/", "");

  const index = slicedPathname.indexOf("/");

  const logoutUser = () => {
    sessionStorage.setItem("userLoggedOut", true);
    sessionStorage.removeItem("authUser");
    setAuthentication(false);
    navigate("/signin");
  };

  const redirectToGetStartedPage = () => {
    navigate(`/auth/${userAuthenticated.user}/classic/get-started`);
  };

  const username = slicedPathname.slice(0, index);

  const projectId = slicedPathname
    .replace(`${userAuthenticated.user}/classic/workspace/`, "")
    .replace("/project/", ":")
    .split(":")[1];

  useEffect(() => {
    const getUserSession = async () => {
      const { userId, sessionNumber } = JSON.parse(
        sessionStorage.getItem("authUser"),
      );
      const userSession = await cookieStore.get(
        "session-" + userId + "_" + sessionNumber,
      );
      if (userSession) {
        setSession(userSession.value);
      } else {
        logoutUser();
      }
    };
    if (userAuthenticated) {
      getUserSession();
    }
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      const { user, userId, sessionNumber } = JSON.parse(
        sessionStorage.getItem("authUser"),
      );
      const validSession = await bcrypt.compare(
        user + "-" + userId + "_" + sessionNumber,
        session,
      );
      if (!validSession) {
        logoutUser();
      }
    };
    if (userAuthenticated && session !== "") {
      checkSession();
    }
  }, [session]);

  useEffect(() => {
    if (!isAuthenticated && !userAuthenticated) {
      if (userLoggedOut) {
        navigate("/signin");
      } else {
        navigate("/signin?redirect=/auth/user/projects");
      }
    }
  }, []);

  if (isAuthenticated || userAuthenticated) {
    if (!checkingNewUserDone) {
      return <p>Checking ...</p>;
    } else {
      if (!newUser) {
        if (username === userAuthenticated.user && projectId.length === 36) {
          return (
            <Project
              user={userAuthenticated.user}
              userId={userAuthenticated.userId}
              setAuthentication={setAuthentication}
              setPreviewModernUI={setPreviewModernUI}
              project={projectId}
              setCheckingNewUserDone={setCheckingNewUserDone}
            />
          );
        } else {
          <WrongRoute />;
        }
      } else {
        setTimeout(() => {
          redirectToGetStartedPage();
        }, 250);
      }
    }
  } else {
    return <WrongRoute />;
  }
}
