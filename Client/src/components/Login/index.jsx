import { useState } from "react";
// import { validar } from "../../utils/validacion";
import "../../App.css";
import "./login.css";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../../public/logoNutrilight.png";
import { GoogleLogin } from "@react-oauth/google";
// import { useDispatch } from "react-redux";
// import { setAuth, setUserToken } from "../../redux/actions";
import photo from "../../../public/login.jpg";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import { Button } from "@mui/material";
import { setUser } from "../../store/slices/userSlice";
import { useDispatch } from "react-redux";

const Login = () => {
  const [userData, setUserData] = useState({ cedula: "", password: "" });
  const [errores, setErrores] = useState({ cedula: "", password: "" });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    // setErrores(validar({ ...userData, [e.target.name]: e.target.value }));
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const submitHandler = (e) => {
    e.preventDefault();
    login(userData);
  };

  const responseMessage = async (response) => {
    const user = jwtDecode(response.credential);
    // dispatch(setUserToken(user));
    const { rol } = userData;

    try {
      const { data } = await axios(`/login/google/?email=${user.email}&rol=&${rol}`);
      const { access } = data;

      window.localStorage.setItem("loggedUser", JSON.stringify(data.user));
      if (access === true) {
        // dispatch(setAuth(access));
        if (data.user.rol ==="admin") {
          navigate("/reportes");
        } else {
          navigate("/tiempos");
        }
      } else {
        window.alert("Usuario o contraseña incorrectos");
      }
    } catch (error) {
      window.alert("Usuario o contraseña incorrectos");
    }
  };

  const errorMessage = (error) => {
    console.log(error);
    window.alert("Usuario o contraseña incorrectos");
  };


  async function login(userData) {
    const { cedula, password } = userData;
    const URL = "/scheduler/login";
    try {
      const { data } = await axios(URL + `?cedula=${cedula}&password=${password}`);
      const { access } = data;
      console.log("DATA LOGIN:", data);
      console.log("ACCESS LOGIN:", access);
      window.localStorage.setItem("loggedUser", JSON.stringify(data.user));
      if (access === true) {
        // dispatch(setAuth(access));
        dispatch(setUser(data.user));
        if (data.rol==="admin" ) {
          navigate("/reportes");

        } else {
          navigate("/tiempos");
        }
      } else {
        window.alert("Usuario o contraseña incorrectos");
      }
    } catch {
      window.alert("Usuario o contraseña incorrectos");
    }
  }

  // const clickHandlerCrear = (e) => {
  //   e.preventDefault();
  //   // setAccess(true);    
  //   navigate("/crearusuario");
  // };

  const clickHandlerRecordatorio = (e) => {
    e.preventDefault();
    // setAccess(true);
    navigate("/recordatoriocontrasena");
  };

  return (
    <div className="containerLogin-photo">
      <div className="containerLogin">
        <form onSubmit={submitHandler} className="formFlex">
          <div className="logoContainer">
            <img src={logo} alt="Logo" className="logoLogin" />
          </div>

          <div className="inputGroup">
            <label htmlFor="cedula" className="labellogin">Usuario:</label>
            <input
              type="number"
              name="cedula"
              id="cedula"
              className="cajalogin"
              placeholder="Ingrese su Usuario"
              value={userData.cedula}
              onChange={handleChange}
            />
            {errores.cedula && <h5 className="errores">{errores.cedula}</h5>}
          </div>

          <div className="inputGroup">
            <label htmlFor="password" className="labellogin">Contraseña:</label>
            <input
              type="password"
              name="password"
              id="password"
              className="cajalogin"
              placeholder="Ingrese su contraseña"
              value={userData.password}
              onChange={handleChange}
            />
            {errores.password && <h5 className="errores">{errores.password}</h5>}
          </div>

          <div className="buttonRow">
            {errores.cedula || errores.password ? null : (
              <Button type="submit">Ingresar</Button>
            )}
          </div>

          <div className="buttonRow">
            {/* <Link to="/crearusuario" onClick={clickHandlerCrear}>
              <Button type="button">Crear usuario</Button>
            </Link> */}
            <Link to="/recordatoriocontrasena" onClick={clickHandlerRecordatorio}>
              <Button type="button">¿Olvidó su contraseña?</Button>
            </Link>
          </div>
        </form>

        {/* <GoogleLogin onSuccess={responseMessage} onError={errorMessage} /> */}
      </div>

      <div className="containerPhoto">
        <img src={photo} alt="Foto login" className="imglogin" />
      </div>
    </div>
  );
};

export default Login;
