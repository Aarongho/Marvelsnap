import React, { useMemo, useState } from "react";

/**
 * Marvel Snap — Phase 1 (Responsive + Deploy Ready)
 * ------------------------------------------------------
 * ✅ 3 locations
 * ✅ Player hand with 5 cards
 * ✅ Drag & drop cards from hand to locations
 * ✅ Power totals per location
 * ✅ Simple energy readout (no enforcement yet)
 * ✅ Responsive layout (mobile, tablet, desktop)
 */

const STARTING_HAND = [
  { id: "c1", name: "Iron Man", cost: 5, power: 0, text: "Ongoing: Your total Power is doubled here." },
  { id: "c2", name: "Ant-Man", cost: 1, power: 1, text: "Ongoing: +3 Power if you have 3 other cards here." },
  { id: "c3", name: "Hulk", cost: 6, power: 12, text: "SMASH!" },
  { id: "c4", name: "Sentinel", cost: 2, power: 3, text: "On Reveal: Add another Sentinel to your hand." },
  { id: "c5", name: "Wolfsbane", cost: 3, power: 1, text: "On Reveal: +2 Power for each other card you have here." },
];

const START_LOCATIONS = [
  { id: "l1", name: "Stark Tower", cards: [] },
  { id: "l2", name: "Nidavellir", cards: [] },
  { id: "l3", name: "Xandar", cards: [] },
];

// -------- Small UI atoms --------
function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ring-white/20 bg-white/10">
      {children}
    </span>
  );
}

function Pill({ children }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ring-black/10 bg-white">
      {children}
    </span>
  );
}

// -------- Card --------
function Card({ card, draggable = false, onDragStart }) {
  return (
    <div
      className={
        "select-none w-28 sm:w-32 h-40 sm:h-44 rounded-2xl border border-black/10 shadow-md bg-gradient-to-br from-white to-slate-100 p-2 flex flex-col justify-between hover:shadow-lg transition " +
        (draggable ? "cursor-grab active:cursor-grabbing" : "cursor-default")
      }
      draggable={draggable}
      onDragStart={(e) => onDragStart && onDragStart(e, card)}
    >
      <div className="flex items-start justify-between">
        <div className="text-xl font-black drop-shadow-sm">{card.cost}</div>
        <Badge>{card.name}</Badge>
      </div>

      <div className="flex-1 flex items-center justify-center text-center text-[10px] sm:text-[11px] px-1 text-slate-700">
        {card.text}
      </div>

      <div className="flex items-end justify-between">
        <div className="text-xs text-slate-500">Cost</div>
        <div className="text-2xl font-extrabold">{card.power}</div>
      </div>
    </div>
  );
}

// -------- Location (drop target) --------
function Location({ lane, onDropCard }) {
  const power = useMemo(() => lane.cards.reduce((sum, c) => sum + (c.power || 0), 0), [lane.cards]);

  const onDragOver = (e) => e.preventDefault();
  const onDrop = (e) => {
    e.preventDefault();
    const payload = e.dataTransfer.getData("application/card");
    if (!payload) return;
    try {
      const card = JSON.parse(payload);
      onDropCard?.(lane.id, card);
    } catch {}
  };

  return (
    <div
      className="flex-1 min-h-[260px] sm:min-h-[280px] rounded-3xl border border-white/15 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] backdrop-blur-sm shadow-inner p-3 flex flex-col gap-3"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-bold tracking-wide uppercase text-sm">{lane.name}</h3>
        <Pill>Power: {power}</Pill>
      </div>

      <div className="flex flex-wrap gap-3">
        {lane.cards.length === 0 && <div className="text-xs text-white/60">Drag cards here</div>}
        {lane.cards.map((c) => (
          <Card key={c.id} card={c} />
        ))}
      </div>
    </div>
  );
}

// -------- Energy Bar --------
function EnergyBar({ turn, energy }) {
  const bubbles = Array.from({ length: 6 }, (_, i) => i + 1);
  return (
    <div className="flex items-center gap-3">
      <Pill>Turn {turn} / 6</Pill>
      <div className="flex items-center gap-1">
        {bubbles.map((n) => (
          <div
            key={n}
            className={
              "w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-white/20 " +
              (n <= energy ? "bg-white" : "bg-white/10")
            }
            title={`Energy ${n}`}
          />
        ))}
      </div>
    </div>
  );
}

// -------- Main Game --------
export default function MarvelSnapPhase1() {
  const [turn, setTurn] = useState(1);
  const [energy, setEnergy] = useState(1);
  const [hand, setHand] = useState(STARTING_HAND);
  const [lanes, setLanes] = useState(START_LOCATIONS);

  const onDragStartCard = (e, card) => {
    e.dataTransfer.setData("application/card", JSON.stringify(card));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDropCard = (laneId, card) => {
    setHand((prev) => prev.filter((c) => c.id !== card.id));
    setLanes((prev) => prev.map((l) => (l.id === laneId ? { ...l, cards: [...l.cards, card] } : l)));
  };

  const nextTurn = () => {
    if (turn >= 6) return;
    const newTurn = turn + 1;
    setTurn(newTurn);
    setEnergy(Math.min(6, newTurn));
  };

  const resetBoard = () => {
    setTurn(1);
    setEnergy(1);
    setHand(STARTING_HAND);
    setLanes(START_LOCATIONS.map((l) => ({ ...l, cards: [] })));
  };

  return (
    <div className="min-h-screen w-full bg-[radial-gradient(ellipse_at_top,rgba(20,40,80,1),#0a0f1a)] text-white">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 md:py-10">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-center md:text-left">
            Marvel Snap — <span className="opacity-90">Phase 1 Board</span>
          </h1>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2">
            <button
              onClick={resetBoard}
              className="rounded-2xl px-4 py-2 bg-white text-slate-900 font-semibold shadow hover:shadow-lg active:scale-[.98] transition"
            >
              Reset
            </button>
            <button
              onClick={nextTurn}
              className="rounded-2xl px-4 py-2 bg-indigo-400/30 ring-1 ring-inset ring-white/20 hover:bg-indigo-400/40 transition"
            >
              Next Turn
            </button>
            <EnergyBar turn={turn} energy={energy} />
          </div>
        </header>

        {/* Board */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {lanes.map((lane) => (
            <Location key={lane.id} lane={lane} onDropCard={handleDropCard} />
          ))}
        </div>

        {/* Hand */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h2 className="uppercase text-sm tracking-wide font-semibold text-white/80">Your Hand</h2>
            <div className="text-xs text-white/60">Drag a card onto any location</div>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory">
            {hand.length === 0 && (
              <div className="text-white/60 text-sm">Your hand is empty. Click Reset to start over.</div>
            )}
            {hand.map((card) => (
              <div key={card.id} className="snap-center">
                <Card card={card} draggable onDragStart={onDragStartCard} />
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 text-xs text-center text-white/50">
          Phase 1 MVP — drag & drop only. In Phase 2 we’ll add energy rules, 6-turn win logic, on-reveal/ongoing effects, and AI.
        </footer>
      </div>
    </div>
  );
}
