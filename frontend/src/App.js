import { createTheme, ThemeProvider } from "@mui/material";
import { useState, lazy, useEffect } from 'react';
import React from "react";
import {
  RouterProvider,
  createBrowserRouter,
} from "react-router-dom";
import palette from "./theme/palette";
import typography from "./theme/typography";
import "./App.css";

// Existing components
import WorkoutPlan from './components/WorkoutPlan';
import DietPlan from './components/DietPlan';
import MembershipPlan from './components/MembershipPlan';
import MembershipPlanUser from './components/MembershipPlansUser';
import WorkoutPlanUser from './components/WorkoutPlanUser';
import DietPlanUser from "./components/DietPlanUser";

// New member components
import AdminDashboard from "./pages/AdminDashboard";
import UserStore from "./pages/UserStore";
import Cart from "./pages/Cart";
import AddSupplement from "./pages/AddSupplement";
import EditSupplement from "./pages/EditSupplement";
import ProductDetail from './pages/ProductDetail';
import InventoryReport from "./pages/InventoryReport";
import SupplimentHome from "./pages/SupplimentHome";
import Dashboard from "./pages/Dashboard";
import Gymhome from "./pages/GymHome";

// Protected route and layouts
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import Layout1 from "./Layout/layout1";
import Layout2 from "./Layout/layout2";
import HomeLayout from "./Layout/homeLayout";
import PaymentPage from "./pages/PaymentPage";

import AdminAppointments from './pages/AdminAppointments';
import AddSession from './pages/AddSession';
import ViewSessions from './pages/ViewSessions';
import EditAppointment from './pages/EditAppointment';
import EditSession from './pages/EditSession';
import PersonalTraining from './pages/PersonalTraining';
import GroupClass from './pages/GroupClass';
import Yoga from './pages/Yoga';
import CrossFit from './pages/CrossFit';
import BookAppointment from './pages/BookAppointment';
import MyAppointments from './pages/MyAppointment';
import ViewAppointment from './pages/ViewAppointment';
import SessionHome from './pages/SessionHome';
import AllSessions from './pages/AllSessions';

// Lazy-loaded pages
const Login = lazy(() => import("./pages/Login/login"));
const Register = lazy(() => import("./pages/Register/register"));
const Home = lazy(() => import("./pages/Home/home"));
const Item01 = lazy(() => import("./pages/Item01/item01"));
const Userinfo = lazy(() => import("./pages/Admin/Userinfo/userinfo"));
const Profile = lazy(() => import("./pages/Profile/profile"));
const Test = lazy(() => import("./pages/Test/test"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/Reset_Password/ResetPassword"));

const theme = createTheme({
  palette: palette.light,
  typography,
});

// Cart storage management
const CART_STORAGE_KEY = 'gym_cart_v2';

const loadCart = () => {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    return savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error('Failed to load cart', error);
    return [];
  }
};

const saveCart = (cart) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error('Failed to save cart', error);
  }
};

function App() {
  const [cart, setCart] = useState(loadCart());
  const [isLoading, setIsLoading] = useState(false);

  // Persist cart to localStorage on changes
  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  // Save cart before page unload
  useEffect(() => {
    const handleBeforeUnload = () => saveCart(cart);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [cart]);

  // Cart operations
  const addToCart = (supplement) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item._id === supplement._id);
      
      if (existingItem) {
        const newQuantity = existingItem.quantity + (supplement.quantity || 1);
        const safeQuantity = Math.min(newQuantity, supplement.stock);
        
        return prevCart.map(item =>
          item._id === supplement._id
            ? { ...item, quantity: safeQuantity }
            : item
        );
      }
      
      const safeQuantity = Math.min(supplement.quantity || 1, supplement.stock);
      return [...prevCart, { ...supplement, quantity: safeQuantity }];
    });
  };

  const removeFromCart = (supplementId) => {
    setCart(prevCart => prevCart.filter(item => item._id !== supplementId));
  };

  const updateCartQuantity = (supplementId, quantity) => {
    if (quantity < 1) {
      removeFromCart(supplementId);
      return;
    }
    
    setCart(prevCart => {
      const item = prevCart.find(item => item._id === supplementId);
      if (!item) return prevCart;
      
      const safeQuantity = Math.min(quantity, item.stock);
      return prevCart.map(item =>
        item._id === supplementId
          ? { ...item, quantity: safeQuantity }
          : item
      );
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  // Component wrappers
  const UserStoreWrapper = () => <UserStore addToCart={addToCart} cartItems={cart} />;
  const CartWrapper = () => (
    <Cart
      cart={cart}
      removeFromCart={removeFromCart}
      updateQuantity={updateCartQuantity}
      clearCart={clearCart}
    />
  );
  const ProductDetailWrapper = () => <ProductDetail addToCart={addToCart} />;
  const PaymentPageWrapper = () => <PaymentPage cart={cart} clearCart={clearCart} />;

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Gymhome />,
    },
    {
      path: "/login",
      element: <Login />,
    },
    {
      path: "/register",
      element: <Register />,
    },
    {
      path: "/forgot-password",
      element: <ForgotPassword />,
    },
    {
      path: "/reset-password/:id/:token",
      element: <ResetPassword />,
    },
    {
      path: "/profile",
      element: (
        <ProtectedRoute allowedRoles={["member", "admin"]}>
          <Profile />
        </ProtectedRoute>
      ),
    },
    {
      path: "/",
      element: (
        <ProtectedRoute allowedRoles={["admin"]}>
          <Layout2 />
        </ProtectedRoute>
      ),
      children: [
        {
          path: "userinfo",
          element: <Userinfo />,
        },
      ],
    },
    {
      path: "/",
      element: (
        <ProtectedRoute allowedRoles={["member"]}>
          <Layout1 />
        </ProtectedRoute>
      ),
      children: [
        {
          path: "session",
          element: <Item01 />,
        },
        {
          path: "store",
          element: <Test />,
        },
      ],
    },
    {
      path: "/",
      element: (
        <ProtectedRoute allowedRoles={["member"]}>
          <HomeLayout />
        </ProtectedRoute>
      ),
      children: [
        {
          path: "home",
          element: <Home />,
        },
      ],
    },
    {
      path: "/workout-plans",
      element: <WorkoutPlan />,
    },
    {
      path: "/diet-plans",
      element: <DietPlan />,
    },
    {
      path: "/membership-plans",
      element: <MembershipPlan />,
    },
    {
      path: "/membership-plans-user",
      element: <MembershipPlanUser />,
    },
    {
      path: "/workout-plans-user",
      element: <WorkoutPlanUser />,
    },
    {
      path: "/suppliment-home",
      element: <SupplimentHome />,
    },
    {
      path: "/admin-dashboard",
      element: <AdminDashboard />,
    },
    {
      path: "/add-supplement",
      element: <AddSupplement />,
    },
    {
      path: "/edit-supplement/:id",
      element: <EditSupplement />,
    },
    {
      path: "/user-store",
      element: <UserStoreWrapper />,
    },
    {
      path: "/cart",
      element: <CartWrapper />,
    },
    {
      path: "/product/:id",
      element: <ProductDetailWrapper />,
    },
    {
      path: "/inventory",
      element: <InventoryReport />,
    },
    {
      path: "/inventory-report",
      element: <InventoryReport />,
    },
    {
      path: "/admin/appointments",
      element: <AdminAppointments />,
    },
    {
      path: "/admin/add-session",
      element: <AddSession />,
    },
    {
      path: "/admin/view-sessions",
      element: <ViewSessions />,
    },
    {
      path: "/edit-appointment/:id",
      element: <EditAppointment />,
    },
    {
      path: "/admin/edit-session/:id",
      element: <EditSession />,
    },
    {
      path: "/services/personal-training",
      element: <PersonalTraining />,
    },
    {
      path: "/services/group-class",
      element: <GroupClass />,
    },
    {
      path: "/services/yoga",
      element: <Yoga />,
    },
    {
      path: "/services/crossfit",
      element: <CrossFit />,
    },
    {
      path: "/book-appointment",
      element: <BookAppointment />,
    },
    {
      path: "/my-appointments",
      element: <MyAppointments />,
    },
    {
      path: "/appointment/:id",
      element: <ViewAppointment />,
    },
    {
      path: "/all-sessions",
      element: <AllSessions />,
    },
    {
      path: "/session-home",
      element: <SessionHome />,
    },
    {
      path: "/diet-plan-user",
      element: <DietPlanUser />,
    },
    {
      path: "/dashboard",
      element: <Dashboard />,
    },
    {
      path: "/paymentpage",
      element: <PaymentPageWrapper />,
    }
  ]);

  return (
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}

export default App;