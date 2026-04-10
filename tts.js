const axios = require("axios");
const fs = require("fs");
const path = require("path");

async function generateVoice(text) {
  const fileName = `audio_${Date.now()}.mp3`;
  const filePath = path.join(__dirname, "audio", fileName);

  // Debug log for API key (remove after testing!)
  console.log("Using ElevenLabs API key:", process.env.ELEVEN_API_KEY);
  console.log("Using ElevenLabs Voice ID:", process.env.VOICE_ID);

  const response = await axios.post(
    `https://api.elevenlabs.io/v1/text-to-speech/${process.env.VOICE_ID}`,
    {
      text: text,
      model_id: "eleven_monolingual_v1"
    },
    {
      headers: {
        "xi-api-key": process.env.ELEVEN_API_KEY,
        "Content-Type": "application/json"
      },
      responseType: "arraybuffer"
    }
  );

  fs.writeFileSync(filePath, response.data);
  return fileName;
}

module.exports = { generateVoice };