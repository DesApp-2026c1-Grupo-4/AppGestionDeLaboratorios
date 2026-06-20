import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getRoleHome, isAuthenticated } from "../utils/auth";
import { LoginLayout } from "../components/Login/LoginLayout";
import { LoginHeader } from "../components/Login/LoginHeader";
import { LoginCard } from "../components/Login/LoginCard";
import { LoginFooter } from "../components/Login/LoginFooter";
import { ForgotPasswordDialog } from "../components/Login/ForgotPasswordDialog";

export function Login() {
  const navigate = useNavigate();
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (getCurrentUser() && isAuthenticated()) {
      navigate(getRoleHome(), { replace: true });
    }
  }, [navigate]);

  if (getCurrentUser() && isAuthenticated()) {
    return null;
  }

  return (
    <LoginLayout>
      <LoginHeader />
      <LoginCard onForgotPassword={() => setForgotOpen(true)} />
      <LoginFooter />
      <ForgotPasswordDialog open={forgotOpen} onClose={() => setForgotOpen(false)} />
    </LoginLayout>
  );
}
