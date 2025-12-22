import { postSchedule } from "../controllers/schedule/postSchedule.js";
import { publishSchedule } from "../controllers/schedule/publishSchedule.js";

const postScheduleHandler = async (req, res) => {
  let response;
   const { storeId, weekStartDate } = req.body;
  try {
    
    response = await postSchedule(storeId, weekStartDate );
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

const publishScheduleHandler = async (req, res) => {
  let response;
   const {id } = req.params;
  try {
    
    response = await publishSchedule(id);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};


export {
  postScheduleHandler,
  publishScheduleHandler 

};