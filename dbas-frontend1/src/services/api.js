const API_URL = "http://192.168.29.247:8000";


// ======================================================
// ADMIN LOGIN
// ======================================================

export async function adminLogin(email, password) {

  const response = await fetch(
    `${API_URL}/admin/login`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
      data.message ||
      "Admin login failed"
    );
  }

  // Save fresh token
  if (data.access_token) {
    localStorage.setItem(
      "admin_token",
      data.access_token
    );
  }

  return data;
}


// ======================================================
// VERIFY ADMIN TOKEN
// ======================================================

export async function verifyAdminToken() {

  const token =
    localStorage.getItem("admin_token");

  // No token
  if (!token) {
    return false;
  }

  try {

    const response = await fetch(
      `${API_URL}/admin/verify`,
      {
        method: "GET",

        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Token invalid / expired / account disabled
    if (!response.ok) {

      localStorage.removeItem(
        "admin_token"
      );

      return false;
    }

    const data = await response.json();

    return (
      data.valid === true &&
      data.role === "admin"
    );

  } catch (error) {

    console.error(
      "Admin token verification failed:",
      error
    );

    return false;
  }
}


// ======================================================
// GET ADMIN USERS
// ======================================================

export async function getAdminUsers() {

  const token =
    localStorage.getItem("admin_token");

  if (!token) {
    throw new Error(
      "Admin session not found. Please log in again."
    );
  }

  const response = await fetch(
    `${API_URL}/admin/users`,
    {
      method: "GET",

      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  // Token expired / invalid
  if (response.status === 401) {

    localStorage.removeItem(
      "admin_token"
    );

    throw new Error(
      "Admin session expired. Please log in again."
    );
  }

  if (!response.ok) {

    throw new Error(
      data.detail ||
      "Failed to fetch users"
    );
  }

  return data;
}


// ======================================================
// UPDATE USER STATUS
// ======================================================

export async function updateUserStatus(
  userId,
  status
) {

  const token =
    localStorage.getItem("admin_token");

  if (!token) {
    throw new Error(
      "Admin session not found. Please log in again."
    );
  }

  const response = await fetch(
    `${API_URL}/admin/users/${userId}/status?status=${status}`,
    {
      method: "PUT",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  // Token expired / invalid
  if (response.status === 401) {

    localStorage.removeItem(
      "admin_token"
    );

    throw new Error(
      "Admin session expired. Please log in again."
    );
  }

  if (!response.ok) {

    throw new Error(
      data.detail ||
      "Failed to update user status"
    );
  }

  return data;
}


// ======================================================
// PROMOTE USER TO ADMIN
// ======================================================

export async function promoteUserToAdmin(
  userId
) {

  const token =
    localStorage.getItem("admin_token");

  if (!token) {
    throw new Error(
      "Admin session not found. Please log in again."
    );
  }

  const response = await fetch(
    `${API_URL}/admin/users/${userId}/promote`,
    {
      method: "PUT",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  // Token expired / invalid
  if (response.status === 401) {

    localStorage.removeItem(
      "admin_token"
    );

    throw new Error(
      "Admin session expired. Please log in again."
    );
  }

  if (!response.ok) {

    throw new Error(
      data.detail ||
      data.message ||
      "Failed to promote user to admin"
    );
  }

  return data;
}


// ======================================================
// ADMIN LOGOUT
// ======================================================

export function adminLogout() {

  localStorage.removeItem(
    "admin_token"
  );
}