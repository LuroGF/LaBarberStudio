import { NextResponse } from "next/server";
import { todayMadrid } from "@/lib/schedule";

/** Fecha oficial para la interfaz de reserva. No depende del reloj del dispositivo. */
export async function GET() {
  return NextResponse.json(
    { today: todayMadrid() },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}
