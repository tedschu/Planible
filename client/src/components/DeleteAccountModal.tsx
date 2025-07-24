import CancelIcon from "@mui/icons-material/Cancel";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

type DeleteAccountModalType = {
  setIsDeleteModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function DeleteAccountModal({ setIsDeleteModalOpen }: DeleteAccountModalType) {
  const [userMessage, setUserMessage] = useState("");
  const { logout } = useAuth();

  const deleteAccount = async () => {
    try {
      const response = await fetch("/api/users/delete-user-account", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        setUserMessage(data.message);
        setTimeout(() => {
          logout();
        }, 2000);
      }

      if (!response.ok) {
        setUserMessage("There was an error. Contact support@dandylion.ai.");
      }
    } catch (error) {
      console.error(error);
      setUserMessage("There was an error. Contact support@dandylion.ai.");
    }
  };

  return (
    <>
      <div className="deleteAccountModalOverlay">
        <div className="deleteAccountContentContainer">
          <CancelIcon
            sx={{
              position: "absolute",
              top: "5px",
              left: "5px",
              fontSize: "large",
              fill: "var(--brand-slate)",
            }}
            onClick={() => setIsDeleteModalOpen(false)}
          />
          <h2 style={{ fontSize: "18px", color: "var(--error)" }}>
            Are you sure you want to delete your account?
          </h2>
          <p>
            When you delete your Dandylion.ai account, we will permanently
            remove:
          </p>
          <ul style={{ textAlign: "left" }}>
            <li>Your account information (email, name, password)</li>
            <li>Your trip plans</li>
            <li>Your shared plans information (emails you shared with)</li>
          </ul>
          <p>
            By clicking the email below, you acknowledge that you{" "}
            <span style={{ fontWeight: "bold" }}>
              will lose access to all of this information on Dandylion.ai.
            </span>{" "}
            We recommend downloading any existing plans you've created.
          </p>
          <button
            className="deleteAccount"
            style={{ marginTop: "25px" }}
            onClick={() => deleteAccount()}
          >
            Delete account
          </button>
          <h3>{userMessage && userMessage}</h3>
        </div>
      </div>
    </>
  );
}

export default DeleteAccountModal;
