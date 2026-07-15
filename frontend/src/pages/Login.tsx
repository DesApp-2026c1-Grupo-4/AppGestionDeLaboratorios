import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getRoleHome, isAuthenticated } from "../utils/auth";
import { LoginLayout } from "../components/Login/LoginLayout";
import { LoginHeader } from "../components/Login/LoginHeader";
import { LoginCard } from "../components/Login/LoginCard";
import { LoginFooter } from "../components/Login/LoginFooter";


export function Login() {
  const navigate = useNavigate();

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
      <LoginCard />
      <LoginFooter />
    </LoginLayout>
  );
}
