import CancelIcon from "@mui/icons-material/Cancel";

type DeleteAccountModalType = {
  setIsDeleteModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function DeleteAccountModal({ setIsDeleteModalOpen }: DeleteAccountModalType) {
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
          <button className="deleteAccount" style={{ marginTop: "25px" }}>
            Delete account
          </button>
        </div>
      </div>
    </>
  );
}

export default DeleteAccountModal;
