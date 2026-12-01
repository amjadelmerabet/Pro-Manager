import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import bcrypt from "bcryptjs";
import Workspace from "../../../pages/auth/workspace/modern/Workspace";
import WrongRoute from "../../public/WrongRoute";

export default function ModernSingleWorkspaceRoute({ isAuthenticated, setAuthentication, setPreviewModernUI, newUser, checkingNewUserDone, setCheckingNewUserDone }) {
  const [session, setSession] = useState("");
  const navigate = useNavigate();
  const { userId: username, workspaceId, id } = useParams();
  const authUser = JSON.parse(sessionStorage.getItem("authUser"));
  const loggedOut = JSON.parse(sessionStorage.getItem("userLoggedOut"));

  useEffect(() => {
    if (!authUser) return;
    cookieStore.get(`session-${authUser.userId}_${authUser.sessionNumber}`).then((value) => {
      if (value) setSession(value.value);
      else { sessionStorage.removeItem("authUser"); setAuthentication(false); navigate("/signin"); }
    });
  }, []);
  useEffect(() => {
    if (authUser && session) bcrypt.compare(`${authUser.user}-${authUser.userId}_${authUser.sessionNumber}`, session).then((valid) => {
      if (!valid) { sessionStorage.removeItem("authUser"); setAuthentication(false); navigate("/signin"); }
    });
  }, [session]);
  useEffect(() => {
    if (!isAuthenticated && !authUser) navigate(loggedOut ? "/signin" : "/signin?redirect=/auth/user/modern/workspaces");
  }, []);

  if (!authUser || (!isAuthenticated && !authUser) || username !== authUser.user || !/^[\w-]{36}$/.test(id || "")) return <WrongRoute />;
  if (!checkingNewUserDone) return <p>Checking…</p>;
  if (newUser) { navigate(`/auth/${authUser.user}/modern/get-started`); return null; }
  return <Workspace user={authUser.user} userId={authUser.userId} workspace={id} setAuthentication={setAuthentication} setPreviewModernUI={setPreviewModernUI} setCheckingNewUserDone={setCheckingNewUserDone} />;
}
