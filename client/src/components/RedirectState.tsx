import { useNavigate } from "react-router-dom";

function RedirectState() {
  const navigate = useNavigate();

  return (
    <>
      <div className="error-container">
        <h3>Oops. Let's get you where you want to be:</h3>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "15px",
          }}
        >
          <button onClick={() => navigate("/me")} className="button login">
            View my plans
          </button>
          <button onClick={() => navigate("/path")} className="button login">
            Create a plan
          </button>
        </div>
      </div>
    </>
  );
}

export default RedirectState;
