import express from "express";
import axios from "axios";

const externalrouter = express.Router();

externalrouter.get("/external-users", async (req, res) => {
  try {
    // dummy api i just want to check the response
    const response = await axios.get("https://jsonplaceholder.typicode.com/users");

    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching external API", error: error.message });
  }
});

export default externalrouter;
