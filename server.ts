import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Modality } from '@google/genai';

dotenv.config();

function pcmToWavBuffer(pcmBuffer: Buffer, sampleRate: number = 24000, numChannels: number = 1, bitsPerSample: number = 16): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // fmt subchunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // Subchunk1Size for PCM
  buffer.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);

  // data subchunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  pcmBuffer.copy(buffer, 44);

  return buffer;
}

let genAIInstance: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in the environment.');
    }
    genAIInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIInstance;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API: Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // API: Single Speaker Text-To-Speech using Gemini 3.1 Flash TTS
  app.post('/api/tts/generate', async (req, res) => {
    try {
      const { text, voice = 'Kore', style = '', language = 'id' } = req.body;

      if (!text || typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({ error: 'Teks tidak boleh kosong' });
      }

      const ai = getGenAI();

      // Build speech prompt with expressive direction if requested
      let promptText = text.trim();
      if (style && style.trim()) {
        promptText = `[Tone/Style: ${style.trim()}] ${promptText}`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-tts-preview',
        contents: [{ parts: [{ text: promptText }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice || 'Kore' },
            },
          },
        },
      });

      const candidate = response.candidates?.[0];
      const part = candidate?.content?.parts?.find(p => p.inlineData && p.inlineData.data);
      const rawPcmBase64 = part?.inlineData?.data;

      if (!rawPcmBase64) {
        throw new Error('Model tidak mengembalikan data audio.');
      }

      // Convert raw PCM to proper WAV buffer
      const pcmBuffer = Buffer.from(rawPcmBase64, 'base64');
      const wavBuffer = pcmToWavBuffer(pcmBuffer, 24000, 1, 16);
      const wavBase64 = wavBuffer.toString('base64');

      res.json({
        success: true,
        audioData: `data:audio/wav;base64,${wavBase64}`,
        mimeType: 'audio/wav',
        sampleRate: 24000,
        voice,
        charCount: text.length,
        wordCount: text.trim().split(/\s+/).length,
      });
    } catch (err: any) {
      console.error('Error generating TTS:', err);
      res.status(500).json({
        error: err?.message || 'Gagal menghasilkan suara dari teks.',
      });
    }
  });

  // API: Multi-Speaker Dialogue TTS
  app.post('/api/tts/dialogue', async (req, res) => {
    try {
      const {
        dialogue,
        speaker1Name = 'Pembicara 1',
        speaker1Voice = 'Kore',
        speaker2Name = 'Pembicara 2',
        speaker2Voice = 'Puck',
      } = req.body;

      if (!dialogue || typeof dialogue !== 'string' || !dialogue.trim()) {
        return res.status(400).json({ error: 'Naskah dialog tidak boleh kosong' });
      }

      const ai = getGenAI();

      const prompt = `TTS the following conversation between ${speaker1Name} and ${speaker2Name}:\n${dialogue.trim()}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-tts-preview',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                {
                  speaker: speaker1Name,
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: speaker1Voice },
                  },
                },
                {
                  speaker: speaker2Name,
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: speaker2Voice },
                  },
                },
              ],
            },
          },
        },
      });

      const candidate = response.candidates?.[0];
      const part = candidate?.content?.parts?.find(p => p.inlineData && p.inlineData.data);
      const rawPcmBase64 = part?.inlineData?.data;

      if (!rawPcmBase64) {
        throw new Error('Model tidak mengembalikan data audio untuk dialog.');
      }

      const pcmBuffer = Buffer.from(rawPcmBase64, 'base64');
      const wavBuffer = pcmToWavBuffer(pcmBuffer, 24000, 1, 16);
      const wavBase64 = wavBuffer.toString('base64');

      res.json({
        success: true,
        audioData: `data:audio/wav;base64,${wavBase64}`,
        mimeType: 'audio/wav',
        sampleRate: 24000,
      });
    } catch (err: any) {
      console.error('Error generating dialogue TTS:', err);
      res.status(500).json({
        error: err?.message || 'Gagal menghasilkan dialog suara.',
      });
    }
  });

  // API: AI Text Enhancer / Script Assistant for Speech
  app.post('/api/tts/enhance', async (req, res) => {
    try {
      const { text, action, targetLanguage = 'id' } = req.body;

      if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: 'Teks diperlukan' });
      }

      const ai = getGenAI();

      let prompt = '';
      if (action === 'natural') {
        prompt = `Perbaiki dan sempurnakan teks berikut agar sangat enak, alami, dan luwes dibacakan oleh Text-to-Speech (tambahkan tanda jeda/koma yang tepat, eja singkatan atau angka jika perlu, gunakan gaya bahasa yang mengalir). Kembalikan HANYA teks hasil revisinya tanpa penjelasan tambahan:\n\n"${text}"`;
      } else if (action === 'podcast') {
        prompt = `Ubah teks berikut menjadi naskah podcast/host yang hangat, ramah, dan memikat untuk dibacakan langsung. Kembalikan HANYA naskah hasil revisi:\n\n"${text}"`;
      } else if (action === 'news') {
        prompt = `Ubah teks berikut menjadi gaya pembaca berita resmi (news anchor) yang lugas, terstruktur, dan tegas. Kembalikan HANYA teks hasil revisi:\n\n"${text}"`;
      } else if (action === 'story') {
        prompt = `Ubah teks berikut menjadi gaya mendongeng (storytelling) yang ekspresif, berirama dramatis dan imajinatif. Kembalikan HANYA naskah hasil dongeng:\n\n"${text}"`;
      } else if (action === 'translate_id') {
        prompt = `Terjemahkan teks berikut ke Bahasa Indonesia yang sangat alami dan enak didengarkan saat dibacakan. Kembalikan HANYA terjemahannya:\n\n"${text}"`;
      } else if (action === 'translate_en') {
        prompt = `Translate the following text to natural, spoken English suitable for TTS voiceover. Return ONLY the translation:\n\n"${text}"`;
      } else if (action === 'summarize') {
        prompt = `Ringkas teks berikut menjadi intisari ringkas 2-3 kalimat yang padat dan jelas untuk dibacakan. Kembalikan HANYA teks ringkasan:\n\n"${text}"`;
      } else {
        prompt = `Perbaiki ejaan, tanda baca, dan susunan kalimat teks berikut agar optimal untuk dibacakan text-to-speech. Kembalikan HANYA teks hasilnya:\n\n"${text}"`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
      });

      const enhancedText = response.text?.trim() || text;

      res.json({
        success: true,
        enhancedText,
      });
    } catch (err: any) {
      console.error('Error enhancing text:', err);
      res.status(500).json({
        error: err?.message || 'Gagal menyempurnakan naskah teks.',
      });
    }
  });

  // API: AI Dialogue Generator
  app.post('/api/tts/generate-dialogue-script', async (req, res) => {
    try {
      const { topic, speaker1Name = 'Budi', speaker2Name = 'Siti' } = req.body;

      if (!topic || typeof topic !== 'string') {
        return res.status(400).json({ error: 'Topik dialog diperlukan' });
      }

      const ai = getGenAI();
      const prompt = `Buat naskah dialog percakapan singkat (4-6 giliran bicara) antara ${speaker1Name} dan ${speaker2Name} tentang topik: "${topic}".
Format persis setiap baris:
${speaker1Name}: [kalimat]
${speaker2Name}: [kalimat]

Gunakan Bahasa Indonesia percakapan yang natural dan menarik. Kembalikan HANYA format dialog di atas tanpa pembuka/penutup lain.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
      });

      res.json({
        success: true,
        script: response.text?.trim() || '',
      });
    } catch (err: any) {
      console.error('Error generating dialogue script:', err);
      res.status(500).json({
        error: err?.message || 'Gagal membuat naskah dialog.',
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Text-to-Speech Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
});
