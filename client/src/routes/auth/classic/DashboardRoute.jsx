import DashboardPage from "../../../pages/auth/dashboard/classic/Dashboard";
import WrongRoute from "../../public/WrongRoute";

import { useLocation, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import bcrypt from "bcryptjs";
// import checkNewUserUtil from "../../../utils/checkNewUserUtil";

export default function ClassicDashboardRoute({
  isAuthenticated,
  setAuthentication,
  setPreviewModernUI,
  newUser,
  checkingNewUserDone,
  setCheckingNewUserDone
}) {
  const [session, setSession] = useState("");
  // const [newUser, setNewUser] = useState(false);

  let navigate = useNavigate();
  let userAuthenticated = JSON.parse(sessionStorage.getItem("authUser"));
  let userLoggedOut = JSON.parse(sessionStorage.getItem("userLoggedOut"));

  const location = useLocation();
  const pathname = location.pathname;
  const slicedPathname = pathname.replace("/auth/", "");

  const index = slicedPathname.indexOf("/");

  const username = slicedPathname.slice(0, index);

  const logoutUser = () => {
    sessionStorage.setItem("userLoggedOut", true);
    sessionStorage.removeItem("authUser");
    setAuthentication(false);
    navigate("/signin");
  };

  const redirectToGetStartedPage = () => {
    navigate(`/auth/${userAuthenticated.user}/classic/get-started`);
  };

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
        navigate("/signin?redirect=/auth/user/dashboard");
      }
    }
  }, []);

  if ((isAuthenticated || userAuthenticated) && !userLoggedOut) {
    if (username === userAuthenticated.user) {
      if (!checkingNewUserDone) {
        return <p>Checking ...</p>;
      } else {
        if (!newUser) {
          return (
            <DashboardPage
              user={userAuthenticated.user}
              userId={userAuthenticated.userId}
              setAuthentication={setAuthentication}
              setPreviewModernUI={setPreviewModernUI}
              setCheckingNewUserDone={setCheckingNewUserDone}
            />
          );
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
}
