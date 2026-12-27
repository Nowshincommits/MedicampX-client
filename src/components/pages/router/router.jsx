import { createBrowserRouter } from "react-router";
import RootLayout from "../../Layouts/RootLayout";
import Home from "../../Home/Home";
import Register from "../Auth/Register/Register";
import SignIn from "../Auth/SignIn/SignIn";
import DashboardLayout from "../../Layouts/DashboardLayout";
import PrivateRoutes from "../../../routes/PrivateRoutes";
import Forbidden from "../Forbidden/Forbidden";
import NotFound from "../NotFound/NotFound";

import AddACamp from "@/components/pages/AddACamp/AddACamp";
import AvailableCamps from "../../AvailableCamps/AvailableCamps";
import Payment from "../../Payment/Payment";
import RegisteredCamps from "../../../components/pages/RegisteredCamps/RegisteredCamps";
import PaymentHistory from "../PaymentHistory/PaymentHistory";
import Analytics from "../Analytics/Analytics";
import Profile from "../ParticipantProfile/Profile";
import ManageCamps from "../ManageCamps/ManageCamps";
import ManageRegisteredCamps from "../ManageRegisteredCamps/ManageRegisteredCamps";
import OrganiserRoutes from "@/routes/OrganiserRoutes";
import ParticipantRoutes from "@/routes/ParticipantRoutes";
import ParticipantManagement from "../ParticipantManagement/ParticipantManagement";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: "available-camps",
        Component: AvailableCamps,
      },
      {
        path: "login",
        Component: SignIn,
      },
      {
        path: "signup",
        Component: Register,
      },
      {
        path: "dashboard",
        element: (
          <PrivateRoutes>
            <DashboardLayout />
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/analytics",
        element: (
          <PrivateRoutes>
            <ParticipantRoutes>
              <Analytics />
            </ParticipantRoutes>
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/add-a-camp",
        element: (
          <PrivateRoutes>
            <OrganiserRoutes>
              <AddACamp />
            </OrganiserRoutes>
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/registered-camps",
        element: (
          <PrivateRoutes>
           <ParticipantRoutes>
             <RegisteredCamps />
           </ParticipantRoutes>
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/manage-registered-camps",
        element: (
          <PrivateRoutes>
            <OrganiserRoutes>
              <ManageRegisteredCamps />
            </OrganiserRoutes>
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/participant-profile",
        element: (
          <PrivateRoutes>
            <Profile />
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/payment-history",
        element: (
          <PrivateRoutes>
            <ParticipantRoutes>
              <PaymentHistory />
            </ParticipantRoutes>
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/organizer-profile",
        element: (
          <PrivateRoutes>
            <Profile />
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/manage-camps",
        element: (
          <PrivateRoutes>
            <OrganiserRoutes>
              <ManageCamps />
            </OrganiserRoutes>
          </PrivateRoutes>
        ),
      },
      {
        path: "dashboard/participant-management",
        element: (
          <PrivateRoutes>
            <OrganiserRoutes>
              <ParticipantManagement>
              </ParticipantManagement>
              </OrganiserRoutes>
          </PrivateRoutes>
        ),
      },
      {
        path: "payment/:id",
        Component: Payment,
      },
      {
        path: "forbidden",
        Component: Forbidden,
      },
      {
        path: "*",
        Component: NotFound,
      },
    ],
  },
]);
