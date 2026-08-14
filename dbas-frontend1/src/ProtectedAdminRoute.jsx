import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { verifyAdminToken } from "./services/api";


function ProtectedAdminRoute({ children }) {

  const [checking, setChecking] =
    useState(true);

  const [authenticated, setAuthenticated] =
    useState(false);


  useEffect(() => {

    async function checkAdmin() {

      const valid =
        await verifyAdminToken();

      setAuthenticated(valid);

      setChecking(false);
    }

    checkAdmin();

  }, []);


  // =========================
  // CHECKING TOKEN
  // =========================

  if (checking) {

    return (
      <div>
        <p>
          Checking administrator access...
        </p>
      </div>
    );
  }


  // =========================
  // NOT AUTHENTICATED
  // =========================

  if (!authenticated) {

    return (
      <Navigate
        to="/admin"
        replace
      />
    );
  }


  // =========================
  // AUTHENTICATED
  // =========================

  return children;
}


export default ProtectedAdminRoute;