import { getLogin} from '../controllers/user/login.js'
import { getLoginGoogle } from '../controllers/user/loginGoogle.js'
import { changePassword, getPassword } from '../controllers/user/password.js'

const loginHandler = async (req, res)=>{
    try {
        const {cedula, password} = req.query
        const response = await getLogin(cedula, password)
        res.status(200).json(response)
    } catch (error) {
        res.status(400).json({error:error.message})
    }
}

const loginHandlerGoogle = async (req, res) => {
  try {
    const { email, rol } = req.query;
    const response = await getLoginGoogle(email, rol);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const recoverPasswordHandler = async (req, res) => {
  try {
    const { correo } = req.query;
        // const { correo} = req.body;

        console.log("Correo query:", req.query);
    const response = await getPassword(correo);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const changePasswordHandler = async (req, res) => {
  try {
    const { cedula,password} = req.query;
        // const { correo} = req.body;

        console.log("Correo query:", req.query);
    const response = await changePassword(cedula,password);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export { loginHandler, loginHandlerGoogle, recoverPasswordHandler, changePasswordHandler };
