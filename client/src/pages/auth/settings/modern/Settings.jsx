import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import SideMenu from "../../dashboard/modern/components/SideMenu";
import "./Settings.css";

export default function Settings({
  user,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const { workspaceId, userId } = JSON.parse(sessionStorage.getItem("authUser"));
  const [selectedTheme, setSelectedTheme] = useState(
    () => sessionStorage.getItem(`userTheme-${userId}`) || "light",
  );

  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await cookieStore.get(`userTheme-${userId}`);
      if (savedTheme?.value === "light" || savedTheme?.value === "dark") {
        setSelectedTheme(savedTheme.value);
        sessionStorage.setItem(`userTheme-${userId}`, savedTheme.value);
      }
    };

    loadTheme();
  }, [userId]);

  const updateTheme = async (theme) => {
    setSelectedTheme(theme);
    sessionStorage.setItem(`userTheme-${userId}`, theme);
    await cookieStore.set({
      name: `userTheme-${userId}`,
      value: theme,
      path: "/",
      secure: true,
      sameSite: "strict",
    });
  };

  return (
    <div className={`settings-page-modern${selectedTheme === "dark" ? " dark" : ""}`}>
      <div className="page-container">
        <SideMenu
          user={user}
          darkMode={selectedTheme === "dark"}
          setPreviewModernUI={setPreviewModernUI}
          useLocalRecentWork={true}
          setAuthentication={setAuthentication}
          setCheckingNewUserDone={setCheckingNewUserDone}
          workspace={workspaceId}
        />
        <main>
          <div className="settings-shell">
            <header className="settings-heading">
              <div>
                <p className="eyebrow poppins-medium">Organization</p>
                <h1 className="poppins-semibold">Settings</h1>
                <p className="heading-note poppins-regular">
                  Set up your Pro Manager experience.
                </p>
              </div>
            </header>

            <section className="settings-card" aria-labelledby="appearance-title">
              <div className="settings-card-heading">
                <div>
                  <p className="card-eyebrow poppins-medium">Preferences</p>
                  <h2 id="appearance-title" className="poppins-semibold">
                    Appearance
                  </h2>
                  <p className="card-description poppins-regular">
                    Choose the appearance of the modern interface.
                  </p>
                </div>
                <span className="coming-soon poppins-medium">Modern UI</span>
              </div>

              <fieldset className="theme-options">
                <legend className="poppins-medium">Theme</legend>
                <label className={`theme-option${selectedTheme === "light" ? " selected" : ""}`}>
                  <input
                    type="radio"
                    name="theme"
                    value="light"
                    checked={selectedTheme === "light"}
                    onChange={() => updateTheme("light")}
                  />
                  <span className="theme-option-icon light-icon">
                    <FiSun aria-hidden="true" />
                  </span>
                  <span className="theme-option-copy">
                    <strong className="poppins-medium">Light</strong>
                    <span className="poppins-regular">A bright, clear workspace</span>
                  </span>
                  <span className="theme-radio" aria-hidden="true" />
                </label>
                <label className={`theme-option${selectedTheme === "dark" ? " selected" : ""}`}>
                  <input
                    type="radio"
                    name="theme"
                    value="dark"
                    checked={selectedTheme === "dark"}
                    onChange={() => updateTheme("dark")}
                  />
                  <span className="theme-option-icon dark-icon">
                    <FiMoon aria-hidden="true" />
                  </span>
                  <span className="theme-option-copy">
                    <strong className="poppins-medium">Dark</strong>
                    <span className="poppins-regular">A softer look for low light</span>
                  </span>
                  <span className="theme-radio" aria-hidden="true" />
                </label>
              </fieldset>
              <p className="settings-note poppins-regular">
                Your choice is applied across the modern interface.
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
