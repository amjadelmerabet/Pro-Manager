import InsightsPage from "../../../pages/auth/insights/classic/Insights";
import WrongRoute from "../../public/WrongRoute";

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import bcrypt from "bcryptjs";

export default function InsightsRoute({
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
  const userAuthenticated = JSON.parse(sessionStorage.getItem("authUser"));
  const userLoggedOut = JSON.parse(sessionStorage.getItem("userLoggedOut"));
  const username = location.pathname.replace("/auth/", "").split("/")[0];

  const logoutUser = () => {
    sessionStorage.setItem("userLoggedOut", true);
    sessionStorage.removeItem("authUser");
    setAuthentication(false);
    navigate("/signin");
  };

  useEffect(() => {
    const getUserSession = async () => {
      const { userId, sessionNumber } = JSON.parse(
        sessionStorage.getItem("authUser"),
      );
      const userSession = await cookieStore.get(
        `session-${userId}_${sessionNumber}`,
      );
      if (userSession) setSession(userSession.value);
      else logoutUser();
    };
    if (userAuthenticated) getUserSession();
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      const { user, userId, sessionNumber } = JSON.parse(
        sessionStorage.getItem("authUser"),
      );
      const validSession = await bcrypt.compare(
        `${user}-${userId}_${sessionNumber}`,
        session,
      );
      if (!validSession) logoutUser();
    };
    if (userAuthenticated && session) checkSession();
  }, [session]);

  useEffect(() => {
    if (!isAuthenticated && !userAuthenticated) {
      navigate("/signin");
    }
  }, []);

  if (isAuthenticated || userAuthenticated) {
    if (username === userAuthenticated.user) {
      if (!checkingNewUserDone) return <p>Checking ...</p>;
      if (!newUser) {
        return (
          <InsightsPage
            user={userAuthenticated.user}
            userId={userAuthenticated.userId}
            setAuthentication={setAuthentication}
            setPreviewModernUI={setPreviewModernUI}
            setCheckingNewUserDone={setCheckingNewUserDone}
          />
        );
      }
      setTimeout(() => {
        navigate(`/auth/${userAuthenticated.user}/classic/get-started`);
      }, 250);
    } else {
      return <WrongRoute />;
    }
  }
}
