/**
 * Reference Desk style: warm scientific-editorial workbench, asymmetric category rail,
 * precise monospaced figures, and #2056D8 reserved for calculation intent.
 */
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeftRight,
  Check,
  Clipboard,
  Clock3,
  Copy,
  Database,
  Droplets,
  Gauge,
  History,
  Layers3,
  Moon,
  Plus,
  Ruler,
  Scale,
  Sun,
  Thermometer,
  Timer,
  Trash2,
  TriangleAlert,
  Weight,
} from "lucide-react";
import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from "react";

type CategoryId =
  | "length"
  | "mass"
  | "temperature"
  | "volume"
  | "speed"
  | "data"
  | "area"
  | "time"
  | "pressure";

type Unit = { id: string; label: string; symbol: string; factor?: number };
type HistoryItem = {
  id: string;
  category: string;
  text: string;
  timestamp: number;
};

const categoryMeta: Record<
  CategoryId,
  { label: string; description: string; base: string; icon: typeof Ruler }
> = {
  length: { label: "Length", description: "Distance & scale", base: "meter", icon: Ruler },
  mass: { label: "Mass", description: "Weight & load", base: "kilogram", icon: Weight },
  temperature: { label: "Temperature", description: "Thermal scale", base: "Celsius", icon: Thermometer },
  volume: { label: "Volume", description: "Capacity & liquid", base: "liter", icon: Droplets },
  speed: { label: "Speed", description: "Motion & pace", base: "meter / second", icon: Gauge },
  data: { label: "Data size", description: "Storage & transfer", base: "byte", icon: Database },
  area: { label: "Area", description: "Surface & land", base: "square meter", icon: Layers3 },
  time: { label: "Time", description: "Duration & interval", base: "second", icon: Timer },
  pressure: { label: "Pressure", description: "Force & atmosphere", base: "pascal", icon: Scale },
};

const BASE_UNITS: Record<CategoryId, Unit[]> = {
  length: [
    { id: "mm", label: "Millimeter", symbol: "mm", factor: 0.001 },
    { id: "cm", label: "Centimeter", symbol: "cm", factor: 0.01 },
    { id: "m", label: "Meter", symbol: "m", factor: 1 },
    { id: "km", label: "Kilometer", symbol: "km", factor: 1000 },
    { id: "in", label: "Inch", symbol: "in", factor: 0.0254 },
    { id: "ft", label: "Foot", symbol: "ft", factor: 0.3048 },
    { id: "yd", label: "Yard", symbol: "yd", factor: 0.9144 },
    { id: "mi", label: "Mile", symbol: "mi", factor: 1609.34 },
  ],
  mass: [
    { id: "mg", label: "Milligram", symbol: "mg", factor: 0.000001 },
    { id: "g", label: "Gram", symbol: "g", factor: 0.001 },
    { id: "kg", label: "Kilogram", symbol: "kg", factor: 1 },
    { id: "t", label: "Tonne", symbol: "t", factor: 1000 },
    { id: "oz", label: "Ounce", symbol: "oz", factor: 0.0283495 },
    { id: "lb", label: "Pound", symbol: "lb", factor: 0.453592 },
  ],
  temperature: [
    { id: "c", label: "Celsius", symbol: "°C" },
    { id: "f", label: "Fahrenheit", symbol: "°F" },
    { id: "k", label: "Kelvin", symbol: "K" },
  ],
  volume: [
    { id: "ml", label: "Milliliter", symbol: "mL", factor: 0.001 },
    { id: "l", label: "Liter", symbol: "L", factor: 1 },
    { id: "m3", label: "Cubic meter", symbol: "m³", factor: 1000 },
    { id: "tsp", label: "Teaspoon", symbol: "tsp", factor: 0.00492892 },
    { id: "tbsp", label: "Tablespoon", symbol: "tbsp", factor: 0.0147868 },
    { id: "floz", label: "Fluid ounce", symbol: "fl oz", factor: 0.0295735 },
    { id: "cup", label: "Cup (US)", symbol: "cup", factor: 0.236588 },
    { id: "pt", label: "Pint", symbol: "pt", factor: 0.473176 },
    { id: "qt", label: "Quart", symbol: "qt", factor: 0.946353 },
    { id: "gal", label: "Gallon", symbol: "gal", factor: 3.78541 },
  ],
  speed: [
    { id: "ms", label: "Meter / second", symbol: "m/s", factor: 1 },
    { id: "kmh", label: "Kilometer / hour", symbol: "km/h", factor: 0.2777777778 },
    { id: "mph", label: "Mile / hour", symbol: "mph", factor: 0.44704 },
    { id: "kt", label: "Knot", symbol: "kt", factor: 0.5144444444 },
    { id: "fts", label: "Foot / second", symbol: "ft/s", factor: 0.3048 },
  ],
  data: [
    { id: "bit", label: "Bit", symbol: "b", factor: 0.125 },
    { id: "byte", label: "Byte", symbol: "B", factor: 1 },
    { id: "kb", label: "Kilobyte", symbol: "KB", factor: 1024 },
    { id: "mb", label: "Megabyte", symbol: "MB", factor: 1024 ** 2 },
    { id: "gb", label: "Gigabyte", symbol: "GB", factor: 1024 ** 3 },
    { id: "tb", label: "Terabyte", symbol: "TB", factor: 1024 ** 4 },
  ],
  area: [
    { id: "mm2", label: "Square millimeter", symbol: "mm²", factor: 0.000001 },
    { id: "cm2", label: "Square centimeter", symbol: "cm²", factor: 0.0001 },
    { id: "m2", label: "Square meter", symbol: "m²", factor: 1 },
    { id: "km2", label: "Square kilometer", symbol: "km²", factor: 1000000 },
    { id: "ha", label: "Hectare", symbol: "ha", factor: 10000 },
    { id: "ac", label: "Acre", symbol: "ac", factor: 4046.8564224 },
    { id: "mi2", label: "Square mile", symbol: "mi²", factor: 2589988.110336 },
  ],
  time: [
    { id: "ms", label: "Millisecond", symbol: "ms", factor: 0.001 },
    { id: "s", label: "Second", symbol: "s", factor: 1 },
    { id: "min", label: "Minute", symbol: "min", factor: 60 },
    { id: "h", label: "Hour", symbol: "h", factor: 3600 },
    { id: "d", label: "Day", symbol: "d", factor: 86400 },
    { id: "wk", label: "Week", symbol: "wk", factor: 604800 },
    { id: "yr", label: "Year", symbol: "yr", factor: 31557600 },
  ],
  pressure: [
    { id: "pa", label: "Pascal", symbol: "Pa", factor: 1 },
    { id: "kpa", label: "Kilopascal", symbol: "kPa", factor: 1000 },
    { id: "bar", label: "Bar", symbol: "bar", factor: 100000 },
    { id: "atm", label: "Atmosphere", symbol: "atm", factor: 101325 },
    { id: "psi", label: "Pound / psi", symbol: "psi", factor: 6894.75729 },
    { id: "torr", label: "Torr", symbol: "mmHg", factor: 133.3223684 },
  ],
};

const linearCategories: CategoryId[] = ["length", "mass", "volume", "speed", "data", "area", "time", "pressure"];
const STORAGE_KEYS = { history: "unit-desk-history-v1", custom: "unit-desk-custom-units-v1", theme: "unit-desk-theme-v1" };

function formatNumber(value: number) {
  if (!Number.isFinite(value)) return "—";
  if (value !== 0 && (Math.abs(value) >= 1e12 || Math.abs(value) < 0.000001)) return value.toExponential(6);
  return value.toFixed(6).replace(/\.?0+$/, "");
}

function convertTemperature(value: number, from: string, to: string) {
  const celsius = from === "c" ? value : from === "f" ? ((value - 32) * 5) / 9 : value - 273.15;
  return to === "c" ? celsius : to === "f" ? (celsius * 9) / 5 + 32 : celsius + 273.15;
}

function getStoredValue<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function Home() {
  const [category, setCategory] = useState<CategoryId>("length");
  const [fromId, setFromId] = useState("mm");
  const [toId, setToId] = useState("cm");
  const [input, setInput] = useState("1");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [isDark, setIsDark] = useState(false);
  const [customUnits, setCustomUnits] = useState<Partial<Record<CategoryId, Unit[]>>>({});
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [customOpen, setCustomOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [customCategory, setCustomCategory] = useState<CategoryId>("length");
  const [customName, setCustomName] = useState("");
  const [customSymbol, setCustomSymbol] = useState("");
  const [customFactor, setCustomFactor] = useState("");

  useEffect(() => {
    setHistory(getStoredValue<HistoryItem[]>(STORAGE_KEYS.history, []));
    setCustomUnits(getStoredValue<Partial<Record<CategoryId, Unit[]>>>(STORAGE_KEYS.custom, {}));
    const wantsDark = window.localStorage.getItem(STORAGE_KEYS.theme) === "dark";
    setIsDark(wantsDark);
    document.documentElement.classList.toggle("dark", wantsDark);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.custom, JSON.stringify(customUnits));
  }, [customUnits]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    window.localStorage.setItem(STORAGE_KEYS.theme, isDark ? "dark" : "light");
  }, [isDark]);

  const units = useMemo(() => [...BASE_UNITS[category], ...(customUnits[category] ?? [])], [category, customUnits]);
  const fromUnit = units.find((unit) => unit.id === fromId) ?? units[0];
  const toUnit = units.find((unit) => unit.id === toId) ?? units[1] ?? units[0];
  const meta = categoryMeta[category];

  const announce = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const selectCategory = (nextCategory: CategoryId) => {
    const nextUnits = [...BASE_UNITS[nextCategory], ...(customUnits[nextCategory] ?? [])];
    setCategory(nextCategory);
    setFromId(nextUnits[0].id);
    setToId((nextUnits[1] ?? nextUnits[0]).id);
    setResult(null);
    setError("");
  };

  const runConversion = (event?: FormEvent) => {
    event?.preventDefault();
    const value = Number(input);
    if (input.trim() === "" || Number.isNaN(value) || !Number.isFinite(value)) {
      setError("Enter a valid finite number to calculate.");
      setResult(null);
      return;
    }
    const nextResult = category === "temperature"
      ? convertTemperature(value, fromUnit.id, toUnit.id)
      : (value * (fromUnit.factor ?? 1)) / (toUnit.factor ?? 1);
    if (!Number.isFinite(nextResult)) {
      setError("This combination does not produce a finite value.");
      setResult(null);
      return;
    }
    setError("");
    setResult(nextResult);
    const text = `${formatNumber(value)} ${fromUnit.symbol} = ${formatNumber(nextResult)} ${toUnit.symbol}`;
    setHistory((entries) => [
      { id: `${Date.now()}-${Math.random()}`, category: meta.label, text, timestamp: Date.now() },
      ...entries,
    ].slice(0, 100));
  };

  const onEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") runConversion();
  };

  const swapUnits = () => {
    const previousResult = result;
    setFromId(toUnit.id);
    setToId(fromUnit.id);
    if (previousResult !== null) setInput(formatNumber(previousResult));
    setResult(null);
    setError("");
  };

  const copyText = async (text: string, notice = "Result copied to clipboard.") => {
    try {
      await navigator.clipboard.writeText(text);
      announce(notice);
    } catch {
      announce("Copy was not available in this browser.");
    }
  };

  const addCustomUnit = () => {
    const factor = Number(customFactor);
    const name = customName.trim();
    const symbol = customSymbol.trim() || name.slice(0, 5);
    if (!name || !Number.isFinite(factor) || factor <= 0) {
      announce("Add a name and a positive base factor.");
      return;
    }
    const unit: Unit = { id: `custom-${Date.now()}`, label: name, symbol, factor };
    setCustomUnits((current) => ({ ...current, [customCategory]: [...(current[customCategory] ?? []), unit] }));
    setCustomName("");
    setCustomSymbol("");
    setCustomFactor("");
    setCustomOpen(false);
    announce(`${name} added to ${categoryMeta[customCategory].label}.`);
  };

  const resultText = result === null ? "Awaiting a measure" : `${formatNumber(result)} ${toUnit.symbol}`;
  const resultEquation = result === null ? "Choose units, enter a value, then calculate." : `${formatNumber(Number(input))} ${fromUnit.symbol} = ${formatNumber(result)} ${toUnit.symbol}`;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#converter" aria-label="Unit Desk home">
          <img src={`${import.meta.env.BASE_URL}assets/unit-desk-logo_18048051.png`} alt="" className="brand-mark" />
          <span className="brand-lockup"><strong>UNIT</strong><em>DESK</em></span>
        </a>
        <div className="topbar-actions">
          <Button variant="ghost" className="topbar-button" onClick={() => setCustomOpen(true)}>
            <Plus aria-hidden="true" /> <span>Custom unit</span>
          </Button>
          <Button variant="ghost" className="topbar-button" onClick={() => setHistoryOpen(true)}>
            <History aria-hidden="true" /> <span>History</span><b>{history.length}</b>
          </Button>
          <Button variant="ghost" size="icon" className="theme-button" onClick={() => setIsDark((value) => !value)} aria-label="Toggle color theme">
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
        </div>
      </header>

      <main className="desk-layout">
        <aside className="category-rail" aria-label="Conversion categories">
          <div className="rail-heading"><span>Unit index</span><i>09</i></div>
          <div className="category-list">
            {(Object.keys(categoryMeta) as CategoryId[]).map((id, index) => {
              const Icon = categoryMeta[id].icon;
              return (
                <button key={id} className={`category-item ${category === id ? "is-active" : ""}`} onClick={() => selectCategory(id)}>
                  <small>{String(index + 1).padStart(2, "0")}</small><Icon aria-hidden="true" /><span>{categoryMeta[id].label}</span>
                </button>
              );
            })}
          </div>
          <div className="rail-note"><span>LOCAL FIRST</span><p>History and custom measures stay on this device.</p></div>
        </aside>

        <section className="workbench" id="converter">
          <div className="intro-grid">
            <div className="intro-copy">
              <p className="eyebrow">Desk 01 <span>·</span> {meta.description} <span>·</span> base: {meta.base}</p>
              <h1>{meta.label} <em>conversion.</em></h1>
              <p className="lead">Choose units, enter a value, calculate.</p>
            </div>
            <div className="measurement-image" aria-hidden="true">
              <img src={`${import.meta.env.BASE_URL}assets/measurement-thread_75249a09.png`} alt="" />
            </div>
          </div>

          <form className="converter-board" onSubmit={runConversion}>
            <div className="board-label-row"><span>01 / Source measure</span><span>04 / Result register</span></div>
            <div className="conversion-grid">
              <label className="value-field">
                <span>Value</span>
                <div className="number-wrap">
                  <input aria-label="Value to convert" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={onEnter} inputMode="decimal" placeholder="0" />
                  <b>{fromUnit.symbol}</b>
                </div>
              </label>

              <label className="unit-field">
                <span>From</span>
                <div className="select-wrap">
                  <select value={fromUnit.id} onChange={(event) => { setFromId(event.target.value); setResult(null); }} aria-label="Convert from unit">
                    {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.label} ({unit.symbol})</option>)}
                  </select>
                  <span className="unit-stamp">{fromUnit.symbol}</span>
                </div>
              </label>

              <button className="swap-button" type="button" onClick={swapUnits} aria-label="Swap from and to units"><ArrowLeftRight aria-hidden="true" /></button>

              <label className="unit-field">
                <span>To</span>
                <div className="select-wrap">
                  <select value={toUnit.id} onChange={(event) => { setToId(event.target.value); setResult(null); }} aria-label="Convert to unit">
                    {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.label} ({unit.symbol})</option>)}
                  </select>
                  <span className="unit-stamp">{toUnit.symbol}</span>
                </div>
              </label>
            </div>

            <div className="measurement-thread" aria-hidden="true">
              <span className="thread-node">SOURCE</span><i /><span className="thread-node">FROM</span><i /><span className="thread-node thread-swap">SWAP</span><i /><span className="thread-node">TO</span><i /><span className="thread-node">RESULT</span>
            </div>
            {error && <div className="error-line" role="alert"><TriangleAlert aria-hidden="true" /> {error}</div>}

            <div className="result-surface" aria-live="polite">
              <div className="result-caption"><span>04 / Calculated result</span><p>{resultEquation}</p></div>
              <div className="result-value">{resultText}</div>
              <Button type="button" variant="outline" className="copy-button" disabled={result === null} onClick={() => result !== null && copyText(resultEquation)}>
                <Copy aria-hidden="true" /> Copy
              </Button>
            </div>
            <div className="board-footer">
              <p>Press <kbd>Enter</kbd> to calculate. Each result is recorded locally.</p>
              <Button type="submit" className="calculate-button"><Check aria-hidden="true" /> Calculate</Button>
            </div>
          </form>

          <div className="reference-grid">
            <section className="unit-ledger">
              <div className="section-heading"><span>Current unit ledger</span><small>{units.length} available</small></div>
              <div className="ledger-list">
                {units.slice(0, 6).map((unit) => (
                  <div className="ledger-row" key={unit.id}><span>{unit.label}</span><b>{unit.symbol}</b><em>{category === "temperature" ? "thermal scale" : `${formatNumber(unit.factor ?? 1)} ${meta.base}`}</em></div>
                ))}
                {units.length > 6 && <div className="ledger-row ledger-more"><span>+ {units.length - 6} more measures</span></div>}
              </div>
            </section>
            <aside className="system-card">
              <img src={`${import.meta.env.BASE_URL}assets/category-mosaic_397e9622.png`} alt="Abstract measurement tools" />
              <div><span>REFERENCE SYSTEM</span><p>Common scales, units, and intervals—kept ready for use.</p></div>
            </aside>
          </div>
        </section>
      </main>

      <footer className="footnote"><span>UNIT DESK / LOCAL UTILITY</span><span>Factors use the same base measures as the source Android app.</span></footer>

      <Dialog open={customOpen} onOpenChange={setCustomOpen}>
        <DialogContent className="desk-dialog">
          <DialogHeader><DialogTitle>Add a custom unit</DialogTitle><DialogDescription>Add a linear unit by its factor to the category’s base measure. Custom units remain on this device.</DialogDescription></DialogHeader>
          <div className="dialog-fields">
            <label><span>Category</span><select value={customCategory} onChange={(event) => setCustomCategory(event.target.value as CategoryId)}>{linearCategories.map((id) => <option key={id} value={id}>{categoryMeta[id].label}</option>)}</select></label>
            <label><span>Unit name</span><input value={customName} onChange={(event) => setCustomName(event.target.value)} placeholder="e.g. Handspan" /></label>
            <label><span>Symbol <em>optional</em></span><input value={customSymbol} onChange={(event) => setCustomSymbol(event.target.value)} placeholder="e.g. hs" /></label>
            <label><span>Factor to {categoryMeta[customCategory].base}</span><input value={customFactor} onChange={(event) => setCustomFactor(event.target.value)} inputMode="decimal" placeholder="e.g. 0.2032" /></label>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setCustomOpen(false)}>Cancel</Button><Button onClick={addCustomUnit}><Plus aria-hidden="true" /> Add unit</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="desk-dialog history-dialog">
          <DialogHeader><DialogTitle>Conversion history</DialogTitle><DialogDescription>Your 100 most recent calculations are retained locally. Select an entry to copy it.</DialogDescription></DialogHeader>
          <div className="history-list">
            {history.length === 0 ? <div className="empty-history"><Clock3 aria-hidden="true" /><p>No conversions recorded yet.</p></div> : history.map((entry) => (
              <button key={entry.id} className="history-row" onClick={() => copyText(entry.text, "History entry copied.")}>
                <span><b>{entry.category}</b><em>{new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", month: "short", day: "numeric" }).format(entry.timestamp)}</em></span><strong>{entry.text}</strong><Clipboard aria-hidden="true" />
              </button>
            ))}
          </div>
          <DialogFooter className="history-footer"><Button variant="outline" onClick={() => setHistoryOpen(false)}>Close</Button><Button variant="ghost" className="clear-history" disabled={history.length === 0} onClick={() => { setHistory([]); announce("History cleared."); }}><Trash2 aria-hidden="true" /> Clear history</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {toast && <div className="toast-note" role="status"><Check aria-hidden="true" /> {toast}</div>}
    </div>
  );
}
