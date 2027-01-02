import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import bcrypt from "bcryptjs";
import SettingsPage from "../../../pages/auth/settings/modern/Settings";
import WrongRoute from "../../public/WrongRoute";

export default function ModernSettingsRoute({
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
  const authenticatedUsername = userAuthenticated?.user;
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
    if (!isAuthenticated && !userAuthenticated) navigate("/signin");
  }, []);

  useEffect(() => {
    if (newUser && authenticatedUsername) {
      navigate(`/auth/${authenticatedUsername}/modern/get-started`);
    }
  }, [newUser, authenticatedUsername, navigate]);

  if (!((isAuthenticated || userAuthenticated) && !userLoggedOut)) return null;
  if (!userAuthenticated || username !== userAuthenticated.user) {
    return <WrongRoute />;
  }
  if (!checkingNewUserDone) return <p>Checking ...</p>;
  if (newUser) return null;

  return (
    <SettingsPage
      user={userAuthenticated.user}
      setAuthentication={setAuthentication}
      setPreviewModernUI={setPreviewModernUI}
      setCheckingNewUserDone={setCheckingNewUserDone}
    />
  );
}
