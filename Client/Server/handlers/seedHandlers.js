
import { postSeed } from "../controllers/seed/postSeed.js";



const postSeedHandler = async (req, res) => {
  let response;

  try {
    response = await postSeed(req.body);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

export { postSeedHandler };