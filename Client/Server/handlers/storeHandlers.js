
import { getStores } from "../controllers/store/getStores.js";

const getStoresHandler = async (req, res) => {
  let response;
  
  try {
    response = await getStores();
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

const postStoreHandler = async (req, res) => {
  let response;

  try {
    response = await postStore(req.body);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

const updateStoreHandler = async (req, res) => {
  let response;
  const { id } = req.params;

  const data = req.body;
  try {
    response = await updateStore(id, data);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

export { getStoresHandler, postStoreHandler, updateStoreHandler};
