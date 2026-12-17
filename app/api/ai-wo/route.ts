import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const availableBoms = Array.isArray(body?.boms) ? body.boms : [];

    if (!prompt) {
      return NextResponse.json(
        { error: 'Perintah produksi tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY_UNCONFIGURED' },
        { status: 503 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const bomSummary = availableBoms
      .map(
        (b: { sku?: string; productName?: string; unit?: string }) =>
          `${b.sku || ''}: ${b.productName || ''} (${b.unit || 'pcs'})`
      )
      .join('; ');

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        'Anda adalah asisten perencana produksi manufaktur LvaraERPmanufacturing berbahasa Indonesia. ' +
        'Ekstrak perintah user menjadi draf Work Order terstruktur dalam JSON. ' +
        'Pilih lini mesin antara "Lini A", "Lini B", atau "Lini C". ' +
        'Jika produk cocok dengan daftar BOM yang diberikan, gunakan nama produk dan SKU tersebut dan hitung estimasi bahan baku secara realistis.',
      input: `Daftar BOM Pabrik: ${bomSummary || 'Botol Kaca 250ml, Tutup Aluminium Ulir, Karton Kemasan 24-Slot'}.\n\nPerintah User: "${prompt}"`,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            productName: {
              type: 'string',
              description: 'Nama produk jadi yang akan diproduksi',
            },
            sku: {
              type: 'string',
              description: 'Kode SKU produk, misal SKU-BTL-250',
            },
            targetQty: {
              type: 'integer',
              description: 'Jumlah target produksi dalam unit/pcs',
            },
            line: {
              type: 'string',
              description: 'Lini produksi: Lini A, Lini B, atau Lini C',
            },
            pic: {
              type: 'string',
              description: 'Nama atau jabatan penanggung jawab operator',
            },
            estimatedHours: {
              type: 'number',
              description: 'Estimasi durasi produksi dalam jam',
            },
            materials: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  qty: { type: 'number' },
                  unit: { type: 'string' },
                },
                required: ['name', 'qty', 'unit'],
              },
              description: 'Daftar estimasi kebutuhan bahan baku',
            },
            notes: {
              type: 'string',
              description: 'Catatan singkat instruksi produksi',
            },
          },
          required: [
            'productName',
            'sku',
            'targetQty',
            'line',
            'pic',
            'estimatedHours',
            'materials',
            'notes',
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'Respons AI kosong.' },
        { status: 502 }
      );
    }

    const draft = JSON.parse(rawText);
    return NextResponse.json({ draft, source: 'gemini' });
  } catch (err) {
    console.error('AI WO generation error:', err);
    return NextResponse.json(
      { error: 'Gagal memproses perintah dengan AI.' },
      { status: 500 }
    );
  }
}
