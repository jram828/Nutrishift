import { models } from "../../DB.js";
import { verifyPassword } from "../../utils/encryptPassword.js";

const {  User, Employee } = models;

const getLogin = async (cedula, password) => {
  console.log("Datos get login:", { cedula, password });
  const login = await User.findOne({
    where: {
      cedula: cedula,
    },
  });

 console.log("Usuario login:", login);
  const isPasswordValid = await verifyPassword(password, login.password);
  
  if (login && isPasswordValid) {
    console.log("Usuario encontrado:", login);
    const user = await Employee.findOne({
      where: {
        cedula: login.cedula,
      },
    });
    console.log("Empleado:", user);
    
    return {
      access: true,
      user: user,
      rol: user ? user.rol : null,
    };
  } else {
    return {
      access: false,
    };
  }
};

export { getLogin };
