// Hooks
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

// Icons
import { IoIosSearch } from "react-icons/io";
import { CgProfile } from "react-icons/cg";
import { GoGear } from "react-icons/go";
import { LuPaintbrush } from "react-icons/lu";
import { BsFillTriangleFill, BsStars } from "react-icons/bs";
import { IoLogOutOutline } from "react-icons/io5";
import { TbBell } from "react-icons/tb";
import { IconContext } from "react-icons/lib";

// Components
import { Link } from "react-router";
import ProfilePicture from "../../../assets/profile-picture.jpg";

// Utils
import logoutUserUtil from "../profile/utils/logoutUserUtil";
import getAccessTokenUtil from "../utils/getAccessTokenUtil";

// Styles
import "./AuthHeader.css";
import { FaRegEye } from "react-icons/fa";

export default function AuthHeader({
  user,
  setAuthentication,
  globalSearch,
  setGlobalSearch,
  theme,
  tokenValidated,
  setTokenValidated,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const [settingsPopup, setSettingsPopup] = useState(false);
  const [tries, setTries] = useState(0);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    type: "",
  });
  const [logoutUser, setLogoutUser] = useState(0);
  const [successfulLogout, setSuccessfulLogout] = useState(false);

  let navigate = useNavigate();

  const { userId, sessionId, token, sessionNumber, workspaceId } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

  const logout = () => {
    setLogoutUser(logoutUser + 1);
  };

  useEffect(() => {
    const deleteSessionCookie = async () => {
      await cookieStore.delete("session-" + userId + "_" + sessionNumber);
    };
    if (successfulLogout) {
      deleteSessionCookie();
      sessionStorage.setItem("userLoggedOut", true);
      sessionStorage.removeItem("authUser");
      setAuthentication(false);
      setCheckingNewUserDone(false);
      navigate("/signin");
    }
  }, [successfulLogout]);

  useEffect(() => {
    if (logoutUser > 0) {
      logoutUserUtil(
        sessionId,
        user,
        token,
        tries,
        setTries,
        tokenValidated,
        setTokenValidated,
        newAccessToken,
        setNewAccessToken,
        setSuccessfulLogout,
      );
    }
  }, [logoutUser]);

  useEffect(() => {
    if (newAccessToken.counter > 0) {
      getAccessTokenUtil(
        user,
        userId,
        sessionId,
        setTokenValidated,
        setTries,
        newAccessToken,
        logoutUser,
        setLogoutUser,
      );
    }
  }, [newAccessToken]);

  const location = useLocation();

  const switchUI = () => {
    setPreviewModernUI(true);
    if (location.pathname.includes("profile")) {
      navigate(`/auth/${user}/modern/dashboard`);
    } else if (location.pathname.includes("insights")) {
      navigate(`/auth/${user}/modern/workspace/${workspaceId}/dashboard`);
    } else {
      let navigateUrl = location.pathname.replace("classic", "modern");
      navigate(navigateUrl);
    }
    sessionStorage.setItem("modern-ui", true);
  };

  return (
    <header className="auth-header">
      <h1 className="application-name poppins-bold">
        <Link to="/">Pro Manager</Link>
      </h1>
      <ul className="auth-menu">
        <li className="auth-menu-item poppins-medium active">
          <Link to={`/auth/${user}/classic/workspace/${workspaceId}/dashboard`}>
            Dashboard
          </Link>
        </li>
        <li className="auth-menu-item poppins-medium">
          <Link
            to={`/auth/${user}/classic/workspace/${workspaceId}/workspaces`}
          >
            Workspaces
          </Link>
        </li>
        <li className="auth-menu-item poppins-medium">
          <Link to={`/auth/${user}/classic/workspace/${workspaceId}/projects`}>
            Projects
          </Link>
        </li>
        <li className="auth-menu-item poppins-medium">
          <Link to={`/auth/${user}/classic/workspace/${workspaceId}/tasks`}>
            Tasks
          </Link>
        </li>
        <li className="auth-menu-item poppins-medium">
          <Link to={`/auth/${user}/classic/workspace/${workspaceId}/insights`}>
            Insights
          </Link>
        </li>
      </ul>
      <div className="search">
        <input
          type="text"
          name="global-search"
          id="global-search"
          className="global-search poppins-regular"
          placeholder="Global search ..."
          value={globalSearch}
          onChange={(event) => setGlobalSearch(event.target.value)}
        />
        <IconContext.Provider
          value={{
            style: { color: "var(--primary-color)", fontSize: "28px" },
          }}
        >
          <IoIosSearch className="search-icon" />
        </IconContext.Provider>
      </div>
      <div className="profile-section poppins-regular">
        <div className="notification-container">
          <IconContext.Provider
            value={{
              style: {
                color:
                  theme === "light" || !theme
                    ? "var(--primary-color)"
                    : "var(--secondary-color-dark)",
                fontSize: "32px",
              },
            }}
          >
            <TbBell className="notification-bell" />
          </IconContext.Provider>
        </div>
        <div className="profile-picture-container">
          <img
            src={ProfilePicture}
            alt="Profile picture"
            className="profile-picture"
            onClick={() => setSettingsPopup(!settingsPopup)}
          />
          <div className={"settings" + (settingsPopup ? " visible" : "")}>
            <IconContext.Provider
              value={{
                style: {
                  color:
                    theme === "light" || theme === ""
                      ? "var(--primary-color)"
                      : "var(--secondary-color-dark)",
                },
              }}
            >
              <BsFillTriangleFill className="triangle" />
            </IconContext.Provider>
            <ul className="settings-list poppins-regular">
              <li className="setting-item">
                <Link
                  to={`/auth/${user}/classic/workspace/${workspaceId}/profile`}
                >
                  <CgProfile />
                  <span>Profile</span>
                </Link>
              </li>
              <li className="setting-item feature-disabled">
                <GoGear />
                <span>Settings</span>
              </li>
              <li className="setting-item feature-disabled">
                <LuPaintbrush />
                <span>Themes</span>
              </li>
              <li className="setting-item">
                <div className="logout-button" onClick={() => logout()}>
                  <IoLogOutOutline />
                  <span>Log out</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <button
        className="switch-to-modern-ui poppins-medium"
        onClick={() => switchUI()}
      >
        <BsStars />
        Preview Modern UI
      </button>
    </header>
  );
}
