"use client";

import { useEffect, useState } from "react";

type Ticket = { n: number; title: string; sub: string; text: string };

// Billetterne åbnes på de fire adventssøndage. Ret datoerne (yyyy-mm-dd) her, hvis det skal være anderledes.
const TICKETS: Record<string, Ticket> = {
  "2026-11-29": { n: 1, title: "AARHUS JULEMARKED", sub: "En dag med julehygge", text: "Julemarked i Aarhus inkl. mad, en valgfri juledrik og måske en lille ting som minde." },
  "2026-12-06": { n: 2, title: "EN LILLE GAVE", sub: "Fra Lübecks julemarked", text: "En lille juleoverraskelse udvalgt til dig på det hyggelige julemarked i Lübeck." },
  "2026-12-13": { n: 3, title: "CAFÉBESØG", sub: "En hyggelig tur på café", text: "En pause fra hverdagen med noget lækkert at drikke og lidt godt til ganen." },
  "2026-12-20": { n: 4, title: "BIOGRAFTUR", sub: "En tur i biografen", text: "Vi vælger en film og nyder en hyggelig biograftur sammen." },
};
const KEY = "advent-open";
const COLORS = ["#d4af37", "#b3263f", "#2f8f5b", "#fbf3de"];

// Tilfældige værdier kun i browseren (efter mount), så server og klient ikke er uenige.
function Particles({ count, kind }: { count: number; kind: "snow" | "confetti" }) {
  const [items, setItems] = useState<React.CSSProperties[]>([]);
  useEffect(() => {
    setItems(Array.from({ length: count }, (_, i) => kind === "snow"
      ? { left: `${Math.random() * 100}%`, animationDuration: `${8 + Math.random() * 10}s`, animationDelay: `${-Math.random() * 18}s`, fontSize: `${8 + Math.random() * 14}px` }
      : { ["--x" as string]: `${(Math.random() - 0.5) * 120}vw`, ["--y" as string]: `${-20 - Math.random() * 60}vh`, ["--r" as string]: `${Math.random() * 720}deg`, background: COLORS[i % COLORS.length], animationDelay: `${2.3 + Math.random() * 0.3}s` }));
  }, [count, kind]);
  return <>{items.map((st, i) => <i key={i} className={kind} style={st}>{kind === "snow" ? "❄" : ""}</i>)}</>;
}

export default function Page() {
  const [today, setToday] = useState("0000-00-00"); // sættes i browseren, så alt starter låst
  const [test, setTest] = useState(false);
  const [opened, setOpened] = useState<string[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [wait, setWait] = useState<string | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);

  useEffect(() => {
    setToday(new Date().toLocaleDateString("sv")); // yyyy-mm-dd, lokal tid
    setTest(location.search.includes("test"));
    try { setOpened(JSON.parse(localStorage[KEY] || "[]")); } catch {}
  }, []);

  function openDoor(d: string) {
    if (!test && d > today) {
      setShake(d);
      setTimeout(() => setShake(null), 500);
      return setWait(`${+d.slice(8)}/${+d.slice(5, 7)}`);
    }
    if (opening) return;
    if (opened.includes(d)) return setCurrent(d);
    const next = [...new Set([...opened, d])];
    setOpened(next);
    try { localStorage[KEY] = JSON.stringify(next); } catch {}
    setOpening(d); // dørens animation tager ~1,3 s, derefter vises billetten
    setTimeout(() => { setOpening(null); setCurrent(d); }, 1300);
  }

  const t = current ? TICKETS[current] : null;
  return (
    <>
      <Particles count={40} kind="snow" />
      <h1>🎄 Charlottes Adventkalender</h1>
      <p className="sub">Fire låger, fire små oplevelser til dig.</p>
      <div id="grid">
        {Object.entries(TICKETS).map(([d, k]) => (
          <button
            key={d}
            className={`door${!test && d > today ? " locked" : ""}${opened.includes(d) ? " open" : ""}${shake === d ? " shake" : ""}${opening === d ? " opening" : ""}`}
            onClick={() => openDoor(d)}
          >
            <span className="in">🎟️</span>
            <span className="panel"><span>🎁</span>{k.n}. advent</span>
          </button>
        ))}
      </div>
      {(t || wait) && (
        <div id="modal" className="show" onClick={(e) => e.target === e.currentTarget && (setCurrent(null), setWait(null))}>
          {t ? <><Particles count={50} kind="confetti" /><div className="printer"><div className="pbody"><span className="led" />BILLETPRINTER</div><div className="paper"><div className="card">
            <div className="tag">EN LILLE ADVENTSOPLEVELSE · BILLET 0{t.n}</div>
            <img src="/photo.png" alt="" />
            <h2>{t.title}</h2>
            <p><b>{t.sub}</b></p>
            <p>{t.text}</p>
            <small>GÆLDER TIL EN HYGGELIG DAG SAMMEN</small>
            <button className="close" onClick={() => setCurrent(null)}>Luk</button>
          </div></div></div></> : <div className="card msg">
            <div style={{ fontSize: "2.5rem" }}>🎅</div>
            <h2>Ikke endnu</h2>
            <p>Denne låge kan først åbnes søndag den {wait}.</p>
            <button className="close" onClick={() => setWait(null)}>Luk</button>
          </div>}
        </div>
      )}
    </>
  );
}
