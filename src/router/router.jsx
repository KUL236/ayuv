import { createBrowserRouter } from "react-router-dom";
import AppShell from "../components/AppShell";
import RequireAuth from "../components/RequireAuth";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import DashboardPage from "../pages/DashboardPage";
import AnalyticsPage from "../pages/AnalyticsPage";
import FitnessPage from "../pages/FitnessPage";
import NutritionPage from "../pages/NutritionPage";
import HeartRatePage from "../pages/HeartRatePage";
import AICoachPage from "../pages/AICoachPage";
import ProfilePage from "../pages/ProfilePage";
import WeightGoalPage from "../pages/WeightGoalPage";
import SettingsPage from "../pages/SettingsPage";
import HelpPage from "../pages/HelpPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/signup", element: <SignupPage /> },
  {
    path: "/",
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "heart-rate", element: <HeartRatePage /> },
      { path: "fitness", element: <FitnessPage /> },
      { path: "nutrition", element: <NutritionPage /> },
      { path: "weight-goal", element: <WeightGoalPage /> },
      { path: "analytics", element: <AnalyticsPage /> },
      { path: "ai-coach", element: <AICoachPage /> },
      { path: "profile", element: <ProfilePage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "help", element: <HelpPage /> },
    ],
  },
]);

export default router;
