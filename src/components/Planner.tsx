"use client";

import { FormEvent, useMemo, useState } from "react";
import { CHECKLIST } from "@/lib/checklist";
import {
  DEFAULT_INCOME,
  DEFAULT_SHARE,
  INCOME_MIN,
  INCOME_SLIDER_MAX,
  calculateWaTax,
  filingLabel,
  formatPercent,
  formatUsd,
  type FilingStatus,
} from "@/lib/tax";

const PHONE_DISPLAY = "425-497-1040";
const PHONE_HREF = "tel:+14254971040";
const EMAIL = "rick.rutherford@mygreenonline.com";

function parseMoney(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (cleaned === "") return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

export function Planner() {
  const [income, setIncome] = useState(DEFAULT_INCOME);
  const [incomeDraft, setIncomeDraft] = useState(formatUsd(DEFAULT_INCOME));
  const [share, setShare] = useState(DEFAULT_SHARE);
  const [filingStatus, setFilingStatus] = useState<FilingStatus>("household");
  const [checked, setChecked] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  const estimate = useMemo(
    () => calculateWaTax({ householdIncome: income, waSourceShare: share, filingStatus }),
    [income, share, filingStatus],
  );

  const selected = CHECKLIST.filter((item) => checked.includes(item.id));

  const summary = useMemo(() => {
    const focus = selected.length
      ? selected.map((item) => `• ${item.title}`).join("\n")
      : "• None selected yet";
    return [
      "WA 2027 Golden-Year Planner summary",
      `Filing status: ${filingLabel(filingStatus)}`,
      `Household income: ${formatUsd(estimate.householdIncome)}`,
      `WA-source share: ${formatPercent(estimate.waSourceShare)}`,
      `WA-source income: ${formatUsd(estimate.waSourceIncome)}`,
      `Illustrative deduction applied: ${formatUsd(estimate.deduction)}`,
      `Income subject to 9.9%: ${formatUsd(estimate.taxableIncome)}`,
      `Illustrative 2028 WA tax: ${formatUsd(estimate.annualTax)}`,
      `Illustrative 5-year WA exposure (2028–2032): ${formatUsd(estimate.fiveYearTax)}`,
      "",
      "2027 focus:",
      focus,
      "",
      "Illustrative estimates only — not formal tax or legal advice.",
    ].join("\n");
  }, [estimate, filingStatus, selected]);

  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(
    "2027 Golden-Year session request",
  )}&body=${encodeURIComponent(
    [`Hello Rick,`, ``, `I would like to book a 20-minute 2027 Golden-Year session.`, ``, summary].join(
      "\n",
    ),
  )}`;

  function commitIncome(raw: string) {
    const parsed = parseMoney(raw);
    const next = parsed === null ? income : parsed;
    const clamped = calculateWaTax({
      householdIncome: next,
      waSourceShare: share,
      filingStatus,
    }).householdIncome;
    setIncome(clamped);
    setIncomeDraft(formatUsd(clamped));
  }

  function toggleItem(id: string) {
    setChecked((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          company,
          website,
          householdIncome: estimate.householdIncome,
          waSourceShare: estimate.waSourceShare,
          filingStatus,
          checklistIds: checked,
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string; message?: string };
      if (!response.ok || !payload.ok) {
        setStatus("error");
        setMessage(payload.error || "The request could not be saved. Please email Rick or call.");
        return;
      }
      setStatus("sent");
      setMessage(payload.message || "Received. Rick’s office has your session request.");
    } catch {
      setStatus("error");
      setMessage("The request could not be saved. Please email Rick or call 425-497-1040.");
    }
  }

  const sliderIncome = Math.min(INCOME_SLIDER_MAX, Math.max(INCOME_MIN, income));

  return (
    <div className="page">
      <header className="topbar">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true">
            MG
          </span>
          <span>
            <strong>MyGreen Tax & Accounting</strong>
            <em>Kirkland, WA · San Juan, PR</em>
          </span>
        </a>
        <a className="top-phone" href={PHONE_HREF}>
          {PHONE_DISPLAY}
        </a>
      </header>

      <main id="top">
        <section className="hero">
          <p className="eyebrow">Washington business owners · ESSB 6346</p>
          <h1>2027 is the Golden Year before Washington’s 9.9% tax over $1 million.</h1>
          <p className="lede">
            Beginning January 1, 2028, Washington taxes household income above a shared $1,000,000
            deduction at 9.9%. For owners netting $1 million or more, 2027 is the planning year
            before that tax starts.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#calculator">
              Estimate the 2028 impact
            </a>
            <a className="button ghost" href="#session">
              Book a 20-minute session
            </a>
          </div>
          <p className="status-note">
            ESSB 6346 remains scheduled for January 1, 2028. Voters rejected Initiative 645 in
            November 2026. A constitutional challenge is pending in court. This page uses the statute
            as enacted.
          </p>
        </section>

        <section className="panel" id="calculator" aria-labelledby="calc-heading">
          <div className="section-head">
            <p className="eyebrow">Interactive estimate</p>
            <h2 id="calc-heading">2028 Washington tax impact</h2>
            <p className="disclaimer-banner">
              Illustrative estimates only — not formal tax or legal advice.
            </p>
          </div>

          <div className="calc-grid">
            <form className="controls" onSubmit={(event) => event.preventDefault()}>
              <label className="field">
                <span>Annual household income</span>
                <input
                  inputMode="decimal"
                  value={incomeDraft}
                  onChange={(event) => setIncomeDraft(event.target.value)}
                  onBlur={(event) => commitIncome(event.target.value)}
                  aria-describedby="income-help"
                />
              </label>
              <input
                className="slider"
                type="range"
                min={INCOME_MIN}
                max={INCOME_SLIDER_MAX}
                step={25000}
                value={sliderIncome}
                aria-label="Annual household income slider"
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setIncome(next);
                  setIncomeDraft(formatUsd(next));
                }}
              />
              <p className="help" id="income-help">
                Slider from {formatUsd(INCOME_MIN)} to {formatUsd(INCOME_SLIDER_MAX)}. Type a higher
                figure if needed.
              </p>

              <label className="field">
                <span>
                  WA-source income share <strong>{formatPercent(share)}</strong>
                </span>
              </label>
              <input
                className="slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(share * 100)}
                aria-label="Washington-source income share"
                onChange={(event) => setShare(Number(event.target.value) / 100)}
              />
              <p className="help">
                Residents generally allocate all income to Washington. A share below 100% illustrates
                a nonresident with Washington-source income.
              </p>

              <fieldset className="toggle">
                <legend>Filing status</legend>
                <div className="toggle-row" role="group" aria-label="Filing status">
                  <button
                    type="button"
                    className={filingStatus === "household" ? "active" : ""}
                    aria-pressed={filingStatus === "household"}
                    onClick={() => setFilingStatus("household")}
                  >
                    Married / household
                  </button>
                  <button
                    type="button"
                    className={filingStatus === "single" ? "active" : ""}
                    aria-pressed={filingStatus === "single"}
                    onClick={() => setFilingStatus("single")}
                  >
                    Single
                  </button>
                </div>
                <p className="help">
                  ESSB 6346 uses one shared $1,000,000 deduction per household. Married couples and
                  registered domestic partners do not each receive a separate $1,000,000 deduction,
                  whether they file jointly or separately.
                </p>
              </fieldset>
            </form>

            <div className="results" aria-live="polite">
              <article>
                <p>WA-sourced income subject to 9.9%</p>
                <strong>{formatUsd(estimate.taxableIncome)}</strong>
                <span>
                  {formatUsd(estimate.waSourceIncome)} Washington-source income, less a{" "}
                  {formatUsd(estimate.deduction)} deduction
                  {estimate.deductionProrated ? " (prorated for the WA-source share)" : ""}.
                </span>
              </article>
              <article>
                <p>Estimated 2028 WA tax bill</p>
                <strong>{formatUsd(estimate.annualTax)}</strong>
                <span>9.9% of income above the applicable deduction.</span>
              </article>
              <article>
                <p>5-year illustrative WA tax exposure</p>
                <strong>{formatUsd(estimate.fiveYearTax)}</strong>
                <span>2028–2032, assuming flat income and a flat $1,000,000 deduction.</span>
              </article>
            </div>
          </div>

          <div className="compare">
            <h3>Stay-vs-move illustrative comparison</h3>
            <p className="help">
              These cards compare Washington millionaires’ tax only. Federal tax, other state taxes,
              and lifestyle costs are outside this estimate.
            </p>
            <div className="compare-grid">
              <article>
                <p className="card-kicker">Stay in Washington</p>
                <strong>{formatUsd(estimate.annualTax)}</strong>
                <span>Illustrative 2028 WA tax if the figures above continue.</span>
              </article>
              <article>
                <p className="card-kicker">Move to a 0% income-tax state</p>
                <strong>{formatUsd(0)}</strong>
                <span>
                  Illustrative WA millionaires’ tax in Florida, Texas, or Nevada only if residency
                  changes completely and no Washington-source income remains. Washington-source
                  income can still be taxed after a move.
                </span>
              </article>
              <article className="featured">
                <p className="card-kicker">Puerto Rico Act 60</p>
                <strong>Separate analysis</strong>
                <span>
                  Act 60 is not an automatic 0% result. Bona fide Puerto Rico residency and a
                  qualifying decree are required. Qualifying export-service income is often taxed at
                  4% in Puerto Rico. Rick Rutherford lives and practices in both Kirkland, WA and San
                  Juan, PR.
                </span>
              </article>
            </div>
          </div>

          <details className="method">
            <summary>How this illustrative estimate is computed</summary>
            <ul>
              <li>
                Entered household income stands in for Washington base income. The statute starts
                from federal AGI and applies Washington modifications.
              </li>
              <li>
                At a 100% WA-source share, the model subtracts the full $1,000,000 household
                deduction, then applies 9.9%.
              </li>
              <li>
                Below 100%, the model prorates the deduction by the WA-source share, matching the
                nonresident rule that uses Washington base income divided by federal AGI.
              </li>
              <li>
                Filing status does not change the deduction. The five-year figure multiplies the
                annual estimate by five and does not apply the inflation indexing that begins in
                2029.
              </li>
              <li>
                The model omits capital-gains adjustments, the $100,000 charitable deduction,
                credits, pass-through elections, and residency day-count facts.
              </li>
            </ul>
          </details>
        </section>

        <section className="panel" id="checklist" aria-labelledby="check-heading">
          <div className="section-head">
            <p className="eyebrow">2027 planning year</p>
            <h2 id="check-heading">Six moves to review before January 1, 2028</h2>
            <p>Check the items that fit your situation. The summary updates as you go.</p>
          </div>
          <ol className="checklist">
            {CHECKLIST.map((item, index) => {
              const on = checked.includes(item.id);
              return (
                <li key={item.id} className={on ? "on" : ""}>
                  <label>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span>
                      <strong>
                        {index + 1}. {item.title}
                      </strong>
                      <em>{item.explanation}</em>
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>
          <aside className="focus" aria-live="polite">
            <h3>Your 2027 Focus Summary</h3>
            <p>
              {selected.length} of {CHECKLIST.length} moves selected
            </p>
            {selected.length === 0 ? (
              <p className="help">Select the moves that apply. None are required to book a session.</p>
            ) : (
              <ul>
                {selected.map((item) => (
                  <li key={item.id}>{item.title}</li>
                ))}
              </ul>
            )}
          </aside>
        </section>

        <section className="panel session" id="session" aria-labelledby="session-heading">
          <div className="section-head">
            <p className="eyebrow">MyGreen Tax & Accounting</p>
            <h2 id="session-heading">Book a 20-min 2027 Golden-Year session.</h2>
            <p>
              We’ll map your moves and quote one flat monthly fee for books + tax + proactive
              strategy.
            </p>
          </div>

          <div className="session-grid">
            <form className="lead-form" onSubmit={onSubmit}>
              <label className="field">
                <span>Name</span>
                <input
                  required
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label className="field">
                <span>Email</span>
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label className="field">
                <span>Phone (optional)</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </label>
              <label className="field">
                <span>Company name</span>
                <input
                  name="company"
                  autoComplete="organization"
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                />
              </label>
              <label className="hp" aria-hidden="true">
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </label>
              <p className="attached">
                Your calculator estimate and checked items are attached automatically.
              </p>
              <pre className="summary-preview">{summary}</pre>
              <button className="button primary" type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Request the session"}
              </button>
              {message ? (
                <p className={status === "error" ? "form-msg error" : "form-msg"} role="status">
                  {message}
                </p>
              ) : null}
            </form>

            <aside className="direct">
              <h3>Prefer to reach Rick directly</h3>
              <p>
                One flat monthly fee covers books, tax, and proactive strategy.
              </p>
              <a className="button primary" href={mailto}>
                Email Rick Directly
              </a>
              <a className="button ghost" href={PHONE_HREF}>
                Call {PHONE_DISPLAY}
              </a>
              <p className="help">
                The email opens with your current calculator summary and checked checklist items.
              </p>
            </aside>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          <strong>Rick Rutherford, CPA, MS, MBA</strong> · MyGreen Tax & Accounting
        </p>
        <p>105 Central Way Ste 205, Kirkland, WA 98033</p>
        <p>207 Calle del Parque, Suite 9, San Juan, PR 00912</p>
        <p>
          <a href="https://mygreenonline.com">MyGreenOnline.com</a> ·{" "}
          <a href={PHONE_HREF}>{PHONE_DISPLAY}</a> · <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
        <p className="fine">
          All figures on this page are illustrative estimates for educational discussion only and are
          not formal tax or legal advice. A session with MyGreen Tax & Accounting is required before
          any planning recommendation. Books, tax, and proactive strategy are quoted as one flat
          monthly fee.
        </p>
      </footer>
    </div>
  );
}
