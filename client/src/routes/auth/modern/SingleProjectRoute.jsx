import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import bcrypt from "bcryptjs";
import ProjectPageModern from "../../../pages/auth/project/modern/Project";
import WrongRoute from "../../public/WrongRoute";

export default function SingleProjectRoute({
  isAuthenticated,
  setAuthentication,
  setPreviewModernUI,
  newUser,
  checkingNewUserDone,
  setCheckingNewUserDone,
}) {
  const [session, setSession] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const authUser = JSON.parse(sessionStorage.getItem("authUser"));
  const loggedOut = JSON.parse(sessionStorage.getItem("userLoggedOut"));
  const username = location.pathname.replace("/auth/", "").split("/")[0];
  const logout = () => {
    sessionStorage.setItem("userLoggedOut", true);
    sessionStorage.removeItem("authUser");
    setAuthentication(false);
    navigate("/signin");
  };

  const redirectToGetStartedPage = () => {
    navigate(`/auth/${authUser.user}/modern/get-started`);
  };

  useEffect(() => {
    const getSession = async () => {
      const userSession = await cookieStore.get(
        `session-${authUser.userId}_${authUser.sessionNumber}`,
      );
      if (userSession) setSession(userSession.value);
      else logout();
    };
    if (authUser) getSession();
  }, []);
  useEffect(() => {
    const checkSession = async () => {
      if (
        !(await bcrypt.compare(
          `${authUser.user}-${authUser.userId}_${authUser.sessionNumber}`,
          session,
        ))
      )
        logout();
    };
    if (authUser && session) checkSession();
  }, [session]);
  useEffect(() => {
    if (!isAuthenticated && !authUser)
      navigate(
        loggedOut ? "/signin" : "/signin?redirect=/auth/user/modern/projects",
      );
  }, []);

  if ((isAuthenticated || authUser) && authUser)
    if (username === authUser.user) {
      if (!checkingNewUserDone) {
        return <p>Checking ...</p>;
      } else {
        if (!newUser) {
          return (
            <ProjectPageModern
              user={authUser.user}
              userId={authUser.userId}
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
