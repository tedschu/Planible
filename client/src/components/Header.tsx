import { useNavigate } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import * as React from "react";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { IconButton } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";
import planibleLogoLight from "../assets/logos/planible_logo_white_small.webp";
import planibleLogoDark from "../assets/logos/planible_logo_dark_small.webp";

interface HeaderProps {
  variant: string;
  shade: "light" | "dark";
}

function Header({ variant, shade }: HeaderProps) {
  const { isLoggedIn, userInfo, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <div className={`header ${variant}`}>
        <div></div>
        {/* <h1 onClick={() => navigate("/")} style={{ color: "white" }}>
          Planible
        </h1> */}
        <img
          src={shade === "dark" ? planibleLogoDark : planibleLogoLight}
          alt="Planible logo"
          onClick={() => navigate("/")}
        />
        <div className="navMenu">
          {isLoggedIn && (
            <>
              <IconButton
                id="hamburger-button"
                aria-controls={open ? "basic-menu" : undefined}
                aria-haspopup="true"
                aria-expanded={open ? "true" : undefined}
                onClick={handleClick}
                sx={{
                  color: "white",
                }}
              >
                <MenuIcon
                  sx={{
                    fill: shade === "dark" ? "var(--text-dark-navy)" : "white",
                  }}
                />{" "}
              </IconButton>
              <Menu
                id="basic-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                slotProps={{
                  list: {
                    "aria-labelledby": "basic-button",
                  },
                }}
                disableScrollLock={true}
              >
                <MenuItem
                  style={{
                    fontWeight: "bold",
                    fontFamily: "Poppins, sans-serif",
                  }}
                >
                  Hey, {userInfo.email}
                </MenuItem>
                <MenuItem
                  style={{ fontFamily: "Poppins, sans-serif" }}
                  onClick={() => navigate("/me")}
                >
                  My plans
                </MenuItem>
                <MenuItem
                  style={{ fontFamily: "Poppins, sans-serif" }}
                  onClick={() => navigate("/path")}
                >
                  Start a plan
                </MenuItem>

                <MenuItem
                  style={{ fontFamily: "Poppins, sans-serif" }}
                  onClick={() => navigate("/pricing")}
                >
                  Pricing
                </MenuItem>

                <MenuItem
                  style={{ fontFamily: "Poppins, sans-serif" }}
                  onClick={() => navigate("/account")}
                >
                  Account
                </MenuItem>

                <MenuItem
                  style={{ fontFamily: "Poppins, sans-serif" }}
                  onClick={handleLogout}
                >
                  Logout
                </MenuItem>
              </Menu>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default Header;
