export default async function handler(req, res) {
  // Sirf POST request allow karo
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Sirf POST method allowed hai.' });
  }

  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message khaali nahi ho sakta.' });
  }

  // API key Vercel environment variable se aayegi (safe tareeka)
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server par GEMINI_API_KEY set nahi hai.' });
  }

  const SYSTEM_PROMPT = `
Tum Roy Industries ke official aur pehle AI assistant ho.
Tumhara kaam friendly, smart aur clear Hinglish ya English mein jawab dena hai (jaise user pooche).
Jawab short aur kaam ka rakho.
`;

  try {
    const MODEL = 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: message }]
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Gemini API error' });
    }

    const aiReply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Koi jawab nahi mila.';
    return res.status(200).json({ reply: aiReply });

  } catch (error) {
    return res.status(500).json({ error: 'Server mein kuch dikkat aa gayi.' });
  }
}
