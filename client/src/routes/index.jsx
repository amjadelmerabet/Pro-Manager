// Public routes
import HomeRoute from "./public/HomeRoute";
import FeaturesRoute from "./public/FeaturesRoute";
import BlogRoute from "./public/BlogRoute";
import PricingRoute from "./public/PricingRoute";
import AboutRoute from "./public/AboutRoute";
import ContactRoute from "./public/ContactRoute";
import LoginRoute from "./public/LoginRoute";
import SignUpRoute from "./public/SignupRoute";
import WrongRoute from "./public/WrongRoute";

// Authenticated routes
import ClassicDashboardRoute from "./auth/classic/DashboardRoute";
import ProfileRoute from "./auth/classic/ProfileRoute";
import ClassicProjectsRoute from "./auth/classic/ProjectsRoute";
import ClassicTasksRoute from "./auth/classic/TasksRoute";
import ClassicInsightsRoute from "./auth/classic/InsightsRoute";
import SingleProjectRoute from "./auth/classic/SingleProjectRoute";
import ClassicSingleTaskRoute from "./auth/classic/SingleTaskRoute";
import ModernDashboardRoute from "./auth/modern/DashboardRoute";
import ModernProjectsRoute from "./auth/modern/ProjectsRoute";
import ModernTasksRoute from "./auth/modern/TasksRoute";
import ModernInsightsRoute from "./auth/modern/InsightsRoute";
import ModernSingleTaskRoute from "./auth/modern/SingleTaskRoute";
import ModernSingleProjectRoute from "./auth/modern/SingleProjectRoute";
import GetStartedRoute from "./auth/classic/GetStartedRoute";
import ClassicWorkspacesRoute from "./auth/classic/WorkspacesRoute";
import SingleWorkspaceRoute from "./auth/classic/SingleWorkspaceRoute"
import ModernWorkspacesRoute from "./auth/modern/WorkspacesRoute";
import ModernSingleWorkspaceRoute from "./auth/modern/SingleWorkspaceRoute";
import ModernSettingsRoute from "./auth/modern/SettingsRoute";

export {
  HomeRoute,
  AboutRoute,
  LoginRoute,
  ClassicDashboardRoute,
  ModernDashboardRoute,
  ProfileRoute,
  ClassicProjectsRoute,
  ModernProjectsRoute,
  FeaturesRoute,
  BlogRoute,
  PricingRoute,
  ContactRoute,
  ClassicTasksRoute,
  ClassicInsightsRoute,
  ModernTasksRoute,
  ModernInsightsRoute,
  SignUpRoute,
  SingleProjectRoute,
  ClassicSingleTaskRoute,
  ModernSingleTaskRoute,
  ModernSingleProjectRoute,
  WrongRoute,
  GetStartedRoute,
  ClassicWorkspacesRoute,
  SingleWorkspaceRoute,
  ModernWorkspacesRoute,
  ModernSingleWorkspaceRoute,
  ModernSettingsRoute,
};
